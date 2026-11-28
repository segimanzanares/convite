<?php

use App\Enums\PlanFeature;
use App\Enums\PlanType;
use App\Models\Client;
use App\Models\Invitation;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use App\Services\LiveGalleryService;

it('sells the live gallery as an extra of a plan without it', function () {
    $client = Client::factory()->create();
    $plan = Plan::factory()->create(['price' => 499]);

    $this->actingAs(User::factory()->create())
        ->post(route('admin.clients.orders.store', $client), [
            'plan_id' => $plan->id,
            'price' => '1699',
            'extras' => ['live_gallery' => '1200'],
        ])
        ->assertSessionHasNoErrors();

    $order = Order::sole();

    expect($order->extras)->toEqual([['feature' => 'live_gallery', 'price' => '1200.00']])
        ->and($order->plan_snapshot['features'])->toBe([])
        ->and($order->price)->toBe('1699.00')
        ->and($order->hasFeature(PlanFeature::LiveGallery))->toBeTrue()
        ->and($order->grantsPanelAccess())->toBeTrue();
});

it('opens the gallery of an invitation whose order bought it as an extra', function () {
    $order = Order::factory()->create(['extras' => [['feature' => 'live_gallery', 'price' => '1200.00']]]);
    $invitation = Invitation::factory()->forOrder($order)->create(['event_date' => today()]);
    $token = app(LiveGalleryService::class)->regenerateToken($invitation);

    $this->actingAs(User::factory()->create())
        ->get(route('admin.invitations.gallery.index', $invitation))
        ->assertOk();
    $this->get(route('invitations.gallery.show', [$invitation, $token]))->assertOk();
    expect($invitation->galleryIsOpen())->toBeTrue();
});

it('adds and removes extras when editing an order', function () {
    $order = Order::factory()->create();
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->put(route('admin.orders.update', $order), [
            'price' => '800',
            'status' => 'active',
            'extras' => ['wishes' => '300'],
        ])
        ->assertSessionHasNoErrors();

    expect($order->refresh()->extras)->toEqual([['feature' => 'wishes', 'price' => '300.00']]);

    // Unchecked extras are not sent
    $this->actingAs($admin)
        ->put(route('admin.orders.update', $order), ['price' => '500', 'status' => 'active'])
        ->assertSessionHasNoErrors();

    expect($order->refresh()->extras)->toBeNull()
        ->and($order->hasFeature(PlanFeature::Wishes))->toBeFalse();
});

it('rejects extras the plan already includes or cannot take', function (array $planFeatures, array $extras, string $field, string $message) {
    $plan = Plan::factory()->withFeatures(...$planFeatures)->create();

    $this->actingAs(User::factory()->create())
        ->post(route('admin.clients.orders.store', Client::factory()->create()), [
            'plan_id' => $plan->id,
            'price' => '1000',
            'extras' => $extras,
        ])
        ->assertSessionHasErrors([$field => $message]);

    expect(Order::count())->toBe(0);
})->with([
    'already in the plan' => [[PlanFeature::LiveGallery], ['live_gallery' => '1200'], 'extras.live_gallery', 'El plan ya incluye este extra.'],
    'check-in without the guest list' => [[], ['check_in' => '600'], 'extras.check_in', 'Este extra requiere un plan con lista de invitados.'],
]);

it('accepts check-in as an extra of a plan with the guest list', function () {
    $plan = Plan::factory()->withPanel()->create();

    $this->actingAs(User::factory()->create())
        ->post(route('admin.clients.orders.store', Client::factory()->create()), [
            'plan_id' => $plan->id,
            'price' => '2000',
            'extras' => ['check_in' => '600'],
        ])
        ->assertSessionHasNoErrors();

    expect(Order::sole()->hasFeature(PlanFeature::CheckIn))->toBeTrue();
});

it('takes extras only on web invitations', function () {
    $plan = Plan::factory()->ofType(PlanType::Printables)->create();

    $this->actingAs(User::factory()->create())
        ->post(route('admin.clients.orders.store', Client::factory()->create()), [
            'plan_id' => $plan->id,
            'price' => '1000',
            'extras' => ['live_gallery' => '1200'],
        ])
        ->assertSessionHasErrors(['extras' => 'Solo las invitaciones web llevan extras.']);
});

it('rejects a feature that is not sold as an extra', function () {
    $plan = Plan::factory()->create();

    $this->actingAs(User::factory()->create())
        ->post(route('admin.clients.orders.store', Client::factory()->create()), [
            'plan_id' => $plan->id,
            'price' => '1000',
            'extras' => ['custom_design' => '2000'],
        ])
        ->assertSessionHasErrors('extras');
});
