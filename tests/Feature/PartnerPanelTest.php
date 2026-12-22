<?php

use App\Enums\CommissionType;
use App\Enums\OrderSource;
use App\Enums\OrderStatus;
use App\Enums\PlanFeature;
use App\Enums\UserRole;
use App\Models\Client;
use App\Models\Order;
use App\Models\Partner;
use App\Models\PartnerPrice;
use App\Models\Plan;
use App\Models\User;
use App\Notifications\PartnerAccessGranted;
use App\Services\PartnerPriceService;
use App\Services\SiteService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

it('gives a partner panel access and emails them a link to choose their password', function () {
    Notification::fake();
    $partner = Partner::factory()->create();

    $this->actingAs(User::factory()->create())
        ->post(route('admin.partners.users.store', $partner), ['name' => 'Ana', 'email' => 'ana@example.com'])
        ->assertRedirect(route('admin.partners.show', $partner));

    $user = User::where('email', 'ana@example.com')->sole();
    expect($user)
        ->role->toBe(UserRole::Partner)
        ->partnerId()->toBe($partner->id)
        ->email_verified_at->not->toBeNull();
    Notification::assertSentTo($user, PartnerAccessGranted::class);
});

it('resends the password email and removes access only for a user of the partner', function () {
    Notification::fake();
    $partner = Partner::factory()->create();
    $partnerUser = User::factory()->partner($partner)->create();
    $otherPartnerUser = User::factory()->partner()->create();
    $this->actingAs(User::factory()->create());

    $this->post(route('admin.partners.users.password-reset', [$partner, $otherPartnerUser]))->assertNotFound();
    $this->delete(route('admin.partners.users.destroy', [$partner, $otherPartnerUser]))->assertNotFound();
    $this->post(route('admin.partners.users.password-reset', [$partner, $partnerUser]))->assertRedirect();
    $this->delete(route('admin.partners.users.destroy', [$partner, $partnerUser]))->assertRedirect();

    Notification::assertSentTo($partnerUser, PartnerAccessGranted::class);
    $this->assertModelMissing($partnerUser);
    $this->assertModelExists($otherPartnerUser);
});

it('deletes the users of a partner deleted without orders', function () {
    $partner = Partner::factory()->create();
    $partnerUser = User::factory()->partner($partner)->create();

    $this->actingAs(User::factory()->create())->delete(route('admin.partners.destroy', $partner));

    $this->assertModelMissing($partner);
    $this->assertModelMissing($partnerUser);
});

it('shows a partner user their sales, without the quotes nor the clients\' contact details', function () {
    $partner = Partner::factory()->reseller()->create();
    Order::factory()->for(Client::factory()->create(['name' => 'Mati', 'phone' => '5512345678']))->create([
        'price' => '1000.00',
        'source' => OrderSource::Partner,
        'partner_id' => $partner->id,
        'commission_type' => CommissionType::Resale,
        'partner_price' => '1500.00',
    ]);
    Order::factory()->create(['partner_id' => $partner->id, 'status' => OrderStatus::Quoted]);
    Order::factory()->create(['partner_id' => Partner::factory()->create()->id]);

    $this->actingAs(User::factory()->partner($partner)->create())
        ->get(app(SiteService::class)->route($partner, 'dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/partner')
            ->where('partner.commission_type', 'resale')
            ->where('summary.margin_total', '500.00')
            ->has('sales', 1)
            ->where('sales.0.client_name', 'Mati')
            ->where('sales.0.partner_margin', '500.00')
            ->missing('sales.0.client')
            ->where('auth.partner', ['id' => $partner->id, 'name' => $partner->name, 'commission_type' => 'resale'])
            ->missing('auth.user.authenticatable'));
});

it('keeps partner users out of the sections only admins manage', function (Closure $request) {
    $partnerUser = User::factory()->partner()->create();

    $request($this->actingAs($partnerUser))->assertForbidden();
})->with([
    'partners' => fn ($test) => $test->get(route('admin.partners.index')),
    'their own partner record' => fn ($test) => $test->get(route('admin.partners.show', auth()->user()->partnerId())),
    'edit their partner record' => fn ($test) => $test->put(route('admin.partners.update', auth()->user()->partnerId()), ['name' => 'Yo']),
    'give access to their partner' => fn ($test) => $test->post(route('admin.partners.users.store', auth()->user()->partnerId()), ['name' => 'Yo', 'email' => 'yo@example.com']),
    'plans' => fn ($test) => $test->get(route('admin.plans.index')),
    'clients' => fn ($test) => $test->get(route('admin.clients.index')),
    'an order of theirs' => fn ($test) => $test->get(route('admin.orders.show', Order::factory()->create(['partner_id' => auth()->user()->partnerId()]))),
    'every invitation' => fn ($test) => $test->get(route('admin.invitations.index')),
    'the invitations of a client user' => fn ($test) => $test->get(route('admin.invitations.mine')),
]);

it('lets a reseller set their prices, never below Convite\'s, and stop offering a plan', function () {
    $partner = Partner::factory()->reseller()->create();
    $basic = Plan::factory()->create(['name' => 'Básico', 'price' => 1000]);
    $premium = Plan::factory()->create(['name' => 'Premium', 'price' => 2000]);
    PartnerPrice::factory()->for($partner)->for($premium)->create(['price' => '2600.00']);
    $this->actingAs(User::factory()->partner($partner)->create());

    $this->put(app(SiteService::class)->route($partner, 'admin.partners.prices.update', $partner), ['plans' => [$basic->id => '999']])
        ->assertSessionHasErrors(["plans.{$basic->id}" => 'El campo el precio de Básico debe ser al menos 1000.00.']);
    $this->put(app(SiteService::class)->route($partner, 'admin.partners.prices.update', $partner), [
        'plans' => [$basic->id => '1500', $premium->id => ''],
        'extras' => [PlanFeature::Wishes->value => '450'],
    ])->assertRedirect(route('admin.partners.prices.edit', $partner));

    expect(app(PartnerPriceService::class)->pricesOf($partner->refresh()))->toBe([
        'plans' => [$basic->id => '1500.00'],
        'extras' => [PlanFeature::Wishes->value => '450.00'],
    ]);
});

it('shows a reseller each plan and extra with Convite\'s price and theirs', function () {
    config(['convite.extra_prices' => ['wishes' => 300, 'check_in' => null, 'seating' => null]]);
    $partner = Partner::factory()->reseller()->create();
    $plan = Plan::factory()->create(['name' => 'Premium', 'price' => 2000]);
    PartnerPrice::factory()->for($partner)->for($plan)->create(['price' => '2600.00']);

    $this->actingAs(User::factory()->partner($partner)->create())
        ->get(app(SiteService::class)->route($partner, 'admin.partners.prices.edit', $partner))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('partner-prices/edit')
            ->where('catalog.plans', [['id' => $plan->id, 'name' => 'Premium', 'type' => 'web_invitation', 'base_price' => '2000.00', 'price' => '2600.00']])
            ->where('catalog.extras', [['feature' => 'wishes', 'base_price' => '300.00', 'price' => null]]));
});

it('only lets the partner\'s own users and admins set a reseller\'s prices', function () {
    $partner = Partner::factory()->reseller()->create();

    $this->actingAs(User::factory()->partner()->create())
        ->get(route('admin.partners.prices.edit', $partner))
        ->assertForbidden();
    $this->actingAs(User::factory()->client()->create())
        ->get(route('admin.partners.prices.edit', $partner))
        ->assertForbidden();
    $this->actingAs(User::factory()->create())
        ->get(route('admin.partners.prices.edit', $partner))
        ->assertOk();
});

it('has no prices for a partner who earns a commission', function () {
    $partner = Partner::factory()->create();

    $this->actingAs(User::factory()->partner($partner)->create())
        ->get(route('admin.partners.prices.edit', $partner))
        ->assertNotFound();
});

it('offers the order form each reseller with their prices', function () {
    $reseller = Partner::factory()->reseller()->create();
    $plan = Plan::factory()->create();
    PartnerPrice::factory()->for($reseller)->for($plan)->create(['price' => '2600.00']);
    $percentPartner = Partner::factory()->create();

    $this->actingAs(User::factory()->create())
        ->get(route('admin.clients.orders.create', Client::factory()->create()))
        ->assertInertia(fn (Assert $page) => $page
            ->where('partners', fn ($partners) => collect($partners)->pluck('prices', 'id')->sortKeys()->all() === [
                $reseller->id => ['plans' => [$plan->id => '2600.00'], 'extras' => []],
                $percentPartner->id => null,
            ]));
});

it('stores a reseller\'s logo as a PNG that fits the site, replacing the one they had', function () {
    Storage::fake('public');
    $partner = Partner::factory()->reseller()->create();
    $this->actingAs(User::factory()->create());

    $this->post(route('admin.partners.logo.store', $partner), ['logo' => UploadedFile::fake()->image('logo.jpg', 2000, 500)])
        ->assertRedirect(route('admin.partners.show', $partner));
    $first = $partner->fresh()->logo_path;
    $this->post(route('admin.partners.logo.store', $partner), ['logo' => UploadedFile::fake()->image('logo.webp', 300, 100)]);
    $second = $partner->fresh()->logo_path;

    expect($first)->toStartWith("partners/{$partner->id}/")->toEndWith('.png')
        ->and($second)->not->toBe($first);
    Storage::disk('public')->assertMissing($first)->assertExists($second);
    expect(getimagesizefromstring(Storage::disk('public')->get($second)))->toMatchArray([0 => 300, 1 => 100, 'mime' => 'image/png']);
});

it('scales a large logo down to fit the site', function () {
    Storage::fake('public');
    $partner = Partner::factory()->reseller()->create();

    $this->actingAs(User::factory()->create())
        ->post(route('admin.partners.logo.store', $partner), ['logo' => UploadedFile::fake()->image('logo.png', 2000, 500)]);

    expect(getimagesizefromstring(Storage::disk('public')->get($partner->fresh()->logo_path)))->toMatchArray([0 => 800, 1 => 200]);
});

it('removes a reseller\'s logo, and deletes it with the partner', function () {
    Storage::fake('public');
    $partner = Partner::factory()->reseller()->create();
    $this->actingAs(User::factory()->create());
    $this->post(route('admin.partners.logo.store', $partner), ['logo' => UploadedFile::fake()->image('logo.png', 300, 100)]);
    $path = $partner->fresh()->logo_path;

    $this->delete(route('admin.partners.logo.destroy', $partner))->assertRedirect(route('admin.partners.show', $partner));

    expect($partner->fresh()->logo_path)->toBeNull();
    Storage::disk('public')->assertMissing($path);

    $this->post(route('admin.partners.logo.store', $partner), ['logo' => UploadedFile::fake()->image('logo.png', 300, 100)]);
    $path = $partner->fresh()->logo_path;
    $this->delete(route('admin.partners.destroy', $partner));

    Storage::disk('public')->assertMissing($path);
});

it('only takes an image as the logo of a reseller, uploaded by an admin', function () {
    Storage::fake('public');
    $reseller = Partner::factory()->reseller()->create();
    $logo = fn () => ['logo' => UploadedFile::fake()->image('logo.png', 300, 100)];

    $this->actingAs(User::factory()->partner($reseller)->create())
        ->post(app(SiteService::class)->route($reseller, 'admin.partners.logo.store', $reseller), $logo())
        ->assertForbidden();

    // On Convite's site again: after a request on the reseller's, route() would build on its host
    $this->actingAs(User::factory()->create());
    $this->post(app(SiteService::class)->route(null, 'admin.partners.logo.store', Partner::factory()->create()), $logo())->assertNotFound();
    $this->post(app(SiteService::class)->route(null, 'admin.partners.logo.store', $reseller), ['logo' => UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml')])
        ->assertSessionHasErrors('logo');

    expect($reseller->fresh()->logo_path)->toBeNull();
});
