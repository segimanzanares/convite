<?php

use App\Enums\PlanType;
use App\Models\Guest;
use App\Models\Invitation;
use App\Models\Order;
use App\Models\Partner;
use App\Models\PartnerPrice;
use App\Models\Plan;
use App\Models\User;
use App\Notifications\RsvpDigest;
use App\Services\CheckInService;
use App\Services\InvitationBriefService;
use App\Services\LiveGalleryService;
use App\Services\SiteService;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Passkeys\Passkey;
use Laravel\Passkeys\Passkeys;

/**
 * An address on the partner's site, e.g. http://ana.localhost:8000/servicios, or on Convite's for null. Unlike route()
 * after a request, it does not depend on the host of the last request.
 */
function onSite(?Partner $partner, string $path = '/'): string
{
    return app(SiteService::class)->url($partner, $path);
}

/**
 * A published invitation the partner resold to their client.
 */
function resoldInvitation(Partner $partner): Invitation
{
    return Invitation::factory()->forOrder(Order::factory()->resoldBy($partner)->create())->create();
}

it('offers on a reseller\'s site only the plans they priced, at their prices, without a discount', function () {
    $partner = Partner::factory()->reseller()->create(['code' => 'ANA', 'name' => 'Ana Planner', 'phone' => '5512345678']);
    $priced = Plan::factory()->create(['name' => 'Premium', 'price' => 2000]);
    $belowBase = Plan::factory()->create(['name' => 'Exclusivo', 'price' => 3000]);
    Plan::factory()->create(['name' => 'Básico', 'price' => 1000]);
    PartnerPrice::factory()->for($partner)->for($priced)->create(['price' => '2600.00']);
    PartnerPrice::factory()->for($partner)->for($belowBase)->create(['price' => '2900.00']);

    $this->get(onSite($partner))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('landing/index')
            ->has('plans', 1)
            ->where('plans.0.name', 'Premium')
            ->where('plans.0.price', '2600.00')
            ->where('partner', ['code' => 'ANA', 'discount_percent' => 0])
            ->where('referral', null)
            ->where('site', ['name' => 'Ana Planner', 'code' => 'ANA', 'whatsapp' => '525512345678']));
});

it('leaves out of a reseller\'s services page the services they priced none of', function () {
    $partner = Partner::factory()->reseller()->create();
    $video = Plan::factory()->ofType(PlanType::TributeVideo)->create(['price' => 1500]);
    Plan::factory()->ofType(PlanType::Printables)->create();
    PartnerPrice::factory()->for($partner)->for($video)->create(['price' => '1800.00']);

    $this->get(onSite($partner, '/servicios'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('servicePlans', 1)
            ->where('servicePlans.0.id', $video->id)
            ->where('servicePlans.0.price', '1800.00'));
});

it('keeps Convite\'s own site at Convite\'s prices', function () {
    $partner = Partner::factory()->reseller()->create();
    $plan = Plan::factory()->create(['price' => 2000]);
    PartnerPrice::factory()->for($partner)->for($plan)->create(['price' => '2600.00']);

    $this->get(route('landing'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('plans.0.price', '2000.00')
            ->where('site', null));
});

it('sends a subdomain that is no reseller\'s site to the same page on Convite\'s', function (Closure $partner) {
    $this->get(onSite($partner(), '/servicios?utm_source=x'))
        ->assertRedirect(onSite(null, '/servicios?utm_source=x'));
})->with([
    'a partner who earns a commission' => fn () => Partner::factory()->create(),
    'an inactive reseller' => fn () => Partner::factory()->reseller()->inactive()->create(),
    'no partner' => fn () => Partner::factory()->reseller()->make(['code' => 'WWW']),
]);

it('serves the panel\'s sign-in page on a reseller\'s site', function () {
    $partner = Partner::factory()->reseller()->create();

    $this->get(onSite($partner, '/admin/login'))->assertOk();
});

it('signs a reseller\'s users and clients in on their site', function (Closure $makeUser) {
    $partner = Partner::factory()->reseller()->create();
    $user = $makeUser($partner);

    $this->post(onSite($partner, '/admin/login'), ['email' => $user->email, 'password' => 'password'])
        ->assertRedirect('/admin');

    $this->assertAuthenticatedAs($user);
})->with([
    'a partner user' => fn (Partner $partner) => User::factory()->partner($partner)->create(),
    'a client they resold to' => fn (Partner $partner) => User::factory()->client(resoldInvitation($partner)->client)->create(),
]);

it('turns away from a site the users whose panel is on another one, telling them where it is', function (Closure $makeUser, bool $onPartnerSite) {
    $partner = Partner::factory()->reseller()->create();
    $user = $makeUser($partner);
    $site = $onPartnerSite ? $partner : null;
    $home = $onPartnerSite ? null : $partner;

    $this->post(onSite($site, '/admin/login'), ['email' => $user->email, 'password' => 'password'])
        ->assertSessionHasErrors(['email' => 'Tu panel está en '.onSite($home, '/admin/login').'. Inicia sesión ahí.']);

    $this->assertGuest();
})->with([
    'an admin on a reseller\'s site' => [fn () => User::factory()->create(), true],
    'a Convite client on a reseller\'s site' => [fn () => User::factory()->client()->create(), true],
    'a reseller\'s user on Convite\'s' => [fn (Partner $partner) => User::factory()->partner($partner)->create(), false],
    'a reseller\'s client on Convite\'s' => [fn (Partner $partner) => User::factory()->client(resoldInvitation($partner)->client)->create(), false],
]);

it('keeps a wrong password a wrong password on any site', function () {
    $partner = Partner::factory()->reseller()->create();
    $user = User::factory()->partner($partner)->create();

    $this->post(onSite(null, '/admin/login'), ['email' => $user->email, 'password' => 'wrong'])
        ->assertSessionHasErrors(['email' => __('auth.failed')]);
});

it('signs out a user whose panel moved to another site and sends them there', function () {
    $partner = Partner::factory()->reseller()->create();
    $user = User::factory()->client(resoldInvitation($partner)->client)->create();

    $this->actingAs($user)->get(onSite(null, '/admin/invitations'))
        ->assertRedirect(onSite($partner, '/admin/invitations'));

    $this->assertGuest();
});

it('lets passkeys sign in only the users of the site, from its own origin', function () {
    $partner = Partner::factory()->reseller()->create();
    $partnerUser = User::factory()->partner($partner)->create();
    $admin = User::factory()->create();

    $this->get(onSite($partner, '/admin/login'))->assertOk();

    $passkeyOf = fn (User $user) => (new Passkey)->setRelation('user', $user);

    expect(config('passkeys.allowed_origins'))->toBe([onSite($partner, '')])
        ->and(Passkeys::allowsLogin(request(), $passkeyOf($partnerUser)))->toBeTrue()
        ->and(Passkeys::allowsLogin(request(), $passkeyOf($admin)))->toBeFalse();
});

it('sends password reset links to the user\'s site', function () {
    Notification::fake();
    $partner = Partner::factory()->reseller()->create();
    $user = User::factory()->partner($partner)->create();

    Password::sendResetLink(['email' => $user->email]);

    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user, $partner) {
        return str_starts_with($notification->toMail($user)->actionUrl, onSite($partner, '/admin/reset-password/'));
    });
});

it('sends email verification links that work on the user\'s site', function () {
    Notification::fake();
    $partner = Partner::factory()->reseller()->create();
    $user = User::factory()->partner($partner)->unverified()->create();

    $user->sendEmailVerificationNotification();

    $url = null;
    Notification::assertSentTo($user, VerifyEmail::class, function (VerifyEmail $notification) use ($user, &$url) {
        $url = $notification->toMail($user)->actionUrl;

        return true;
    });

    expect($url)->toStartWith(onSite($partner, '/admin/'));

    $this->actingAs($user)->get($url)->assertRedirect();

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

it('links the RSVP digest to the client\'s site', function () {
    $partner = Partner::factory()->reseller()->create();
    $invitation = resoldInvitation($partner);
    $user = User::factory()->client($invitation->client)->create();

    $mail = (new RsvpDigest($invitation, CarbonImmutable::parse('2026-11-10')))->toMail($user);

    expect($mail->viewData['url'])->toBe(onSite($partner, "/admin/invitations/{$invitation->slug}/rsvps"))
        ->and($mail->viewData['settingsUrl'])->toBe(onSite($partner, '/admin/settings/profile'));
});

it('sends a reseller\'s short link to their site', function () {
    $partner = Partner::factory()->reseller()->create(['code' => 'ANA']);

    $this->get(route('partners.link', 'ana'))
        ->assertRedirect(onSite($partner, '/?utm_source=ana&utm_medium=aliado&utm_campaign=wedding_planner'));
});

it('moves a reseller\'s invitation opened on Convite\'s site to theirs', function () {
    $partner = Partner::factory()->reseller()->create();
    $invitation = resoldInvitation($partner);

    $this->get(route('invitations.show', [$invitation, 'v' => 2]))
        ->assertStatus(301)
        ->assertRedirect(onSite($partner, "/i/{$invitation->slug}?v=2"));
    $this->get(onSite($partner, "/i/{$invitation->slug}"))->assertOk();
});

it('lets a panel user who may view a reseller\'s invitation open it on Convite\'s site', function () {
    $invitation = resoldInvitation(Partner::factory()->reseller()->create());

    $this->actingAs(User::factory()->create())
        ->get(route('invitations.show', $invitation))
        ->assertOk();
});

it('serves on a reseller\'s site only their invitations and the demos', function () {
    $partner = Partner::factory()->reseller()->create();

    $this->get(onSite($partner, '/i/'.resoldInvitation(Partner::factory()->reseller()->create())->slug))->assertNotFound();
    $this->get(onSite($partner, '/i/'.Invitation::factory()->forOrder(Order::factory()->create())->create()->slug))->assertNotFound();
    $this->get(onSite($partner, '/i/'.Invitation::factory()->create()->slug))->assertOk();
});

it('serves a reseller\'s invitation on Convite\'s site once they no longer have one', function () {
    $partner = Partner::factory()->reseller()->create();
    $invitation = resoldInvitation($partner);
    $partner->update(['is_active' => false]);

    $this->get(route('invitations.show', $invitation))->assertOk();
});

it('points the links of a reseller\'s invitation to their site', function () {
    $partner = Partner::factory()->reseller()->create();
    $invitation = resoldInvitation($partner);
    $invitation->forceFill(['door_token' => 'door1', 'gallery_token' => 'photos1', 'brief_token' => 'brief1'])->save();
    $guest = Guest::factory()->for($invitation)->create(['token' => 'guest1']);

    expect($guest->url())->toBe(onSite($partner, "/i/{$invitation->slug}/guest1"))
        ->and(app(CheckInService::class)->doorUrl($invitation))->toBe(onSite($partner, "/i/{$invitation->slug}/puerta/door1"))
        ->and(app(LiveGalleryService::class)->uploadUrl($invitation))->toBe(onSite($partner, "/i/{$invitation->slug}/fotos/photos1"))
        ->and(app(InvitationBriefService::class)->url($invitation))->toBe(onSite($partner, '/datos/brief1'));
    $this->get(onSite($partner, "/i/{$invitation->slug}"))
        ->assertInertia(fn (Assert $page) => $page
            ->where('conviteUrl', onSite($partner, "/?utm_source=invitacion&utm_medium=credito&utm_campaign={$invitation->template}")));
});

it('sends the demo\'s WhatsApp button on a reseller\'s site to the reseller', function () {
    $partner = Partner::factory()->reseller()->create(['code' => 'ANA', 'phone' => '5512345678']);

    $this->get(onSite($partner, '/i/'.Invitation::factory()->create()->slug))
        ->assertInertia(fn (Assert $page) => $page
            ->where('demoContact.code', 'ANA')
            ->where('demoContact.whatsapp', '525512345678'));
});

it('refuses a reseller a code that is a reserved subdomain, and a reseller without a phone', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('admin.partners.store'), [
            'name' => 'Ana',
            'kind' => 'influencer',
            'code' => 'www',
            'commission_type' => 'resale',
        ])
        ->assertSessionHasErrors([
            'code' => 'Ese código está reservado para los sitios de Convite. Elige otro.',
            'phone' => 'Un aliado de reventa necesita teléfono: los visitantes de su sitio le escriben a su WhatsApp.',
        ]);

    expect(Partner::count())->toBe(0);
});
