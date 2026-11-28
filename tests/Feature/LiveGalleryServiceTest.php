<?php

use App\Enums\InvitationStatus;
use App\Enums\PlanFeature;
use App\Enums\PlanType;
use App\Models\Client;
use App\Models\GalleryPhoto;
use App\Models\Invitation;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * An invitation whose order sold the live gallery on its own, with the event today and a gallery link.
 */
function galleryOnlyInvitation(): Invitation
{
    $order = Order::factory()->for(Plan::factory()->ofType(PlanType::LiveGallery))->create();
    $invitation = Invitation::factory()->forOrder($order)->create(['template' => 'boda-clasica', 'event_date' => today()]);
    $invitation->forceFill(['gallery_token' => 'abc123'])->save();

    return $invitation;
}

it('sells the live gallery on its own with a gallery ready to share', function () {
    $client = Client::factory()->create(['name' => 'Ana Ruiz']);
    $plan = Plan::factory()->ofType(PlanType::LiveGallery)->create(['price' => 1200]);

    $response = $this->actingAs(User::factory()->create())
        ->post(route('admin.clients.orders.store', $client), [
            'plan_id' => $plan->id,
            'price' => '1200',
            'event_kind' => 'wedding',
            'event_title' => 'Boda de Ana y Luis',
            'event_date' => '2027-03-20',
        ])
        ->assertSessionHasNoErrors();

    $order = Order::sole();
    $invitation = $order->invitations()->sole();
    $response->assertRedirect(route('admin.invitations.gallery.index', $invitation));

    expect($invitation)
        ->client_id->toBe($client->id)
        ->title->toBe('Boda de Ana y Luis')
        ->status->toBe(InvitationStatus::Published)
        ->gallery_token->not->toBeNull()
        ->and($invitation->event_date->toDateString())->toBe('2027-03-20')
        ->and($invitation->isGalleryOnly())->toBeTrue()
        ->and($order->hasFeature(PlanFeature::LiveGallery))->toBeTrue()
        ->and($order->hasFeature(PlanFeature::Wishes))->toBeFalse()
        ->and($order->grantsPanelAccess())->toBeTrue();
});

it('asks for the title, kind and date of the event when selling the gallery on its own', function () {
    $plan = Plan::factory()->ofType(PlanType::LiveGallery)->create();

    $this->actingAs(User::factory()->create())
        ->post(route('admin.clients.orders.store', Client::factory()->create()), ['plan_id' => $plan->id, 'price' => '1200'])
        ->assertSessionHasErrors([
            'event_title' => 'El campo título del evento es obligatorio.',
            'event_kind' => 'El campo tipo de evento es obligatorio.',
            'event_date' => 'El campo fecha del evento es obligatorio.',
        ]);

    expect(Order::count())->toBe(0);
});

it('serves only the gallery pages of a gallery sold on its own', function () {
    $invitation = galleryOnlyInvitation();

    $this->get(route('invitations.gallery.show', [$invitation, 'abc123']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('live-gallery/upload'));
    $this->get(route('invitations.gallery.wall', [$invitation, 'abc123']))->assertOk();
    $this->get(route('invitations.show', $invitation))->assertNotFound();
    $this->actingAs(User::factory()->create())
        ->get(route('admin.invitations.content.edit', $invitation))
        ->assertNotFound();
});

it('keeps the gallery pages of a video invitation closed', function () {
    $order = Order::factory()->for(Plan::factory()->ofType(PlanType::VideoInvitation))->create();
    $invitation = Invitation::factory()->forOrder($order)->create(['event_date' => today()]);
    $invitation->forceFill(['gallery_token' => 'abc123'])->save();

    $this->get(route('invitations.gallery.show', [$invitation, 'abc123']))->assertNotFound();
});

it('publishes a gallery sold on its own without a time or content', function () {
    $invitation = galleryOnlyInvitation();
    $invitation->update(['status' => InvitationStatus::Draft]);

    $this->actingAs(User::factory()->create())
        ->put(route('admin.invitations.update', $invitation), [
            'slug' => $invitation->slug,
            'template' => 'boda-clasica',
            'order_id' => $invitation->order_id,
            'event_date' => '2027-03-20',
            'status' => 'published',
            'title' => 'Boda de Ana y Luis',
            'description' => 'Galería en vivo',
        ])
        ->assertSessionHasNoErrors();

    expect($invitation->fresh()->isPublished())->toBeTrue();
});

it('suggests the price of the gallery plan for the gallery as an extra', function () {
    $client = Client::factory()->create();
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->get(route('admin.clients.orders.create', $client))
        ->assertInertia(fn (Assert $page) => $page
            ->where('extraOptions', fn ($options) => ! collect($options)->contains('feature', 'live_gallery')));

    Plan::factory()->ofType(PlanType::LiveGallery)->create(['price' => 1350]);

    $this->actingAs($admin)
        ->get(route('admin.clients.orders.create', $client))
        ->assertInertia(fn (Assert $page) => $page
            ->where('extraOptions', fn ($options) => collect($options)->firstWhere('feature', 'live_gallery')['price'] === '1350.00'));
});

it('shows the client how many photos their gallery got', function () {
    $invitation = galleryOnlyInvitation();
    GalleryPhoto::factory()->count(2)->for($invitation)->create();

    $this->actingAs(User::factory()->client($invitation->client)->create())
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/client')
            ->where('invitations.0.photos', 2)
            ->where('invitations.0.invitation.offers_web', false));
});
