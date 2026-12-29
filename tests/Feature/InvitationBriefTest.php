<?php

use App\Enums\PlanFeature;
use App\Enums\PlanType;
use App\Models\Client;
use App\Models\Invitation;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use App\Notifications\InvitationBriefSubmitted;
use App\Services\InvitationBriefService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('public');
    Notification::fake();
});

function invitationWithBrief(array $attributes = []): Invitation
{
    $invitation = Invitation::factory()->draft()->create(['template' => 'boda-clasica', ...$attributes]);
    app(InvitationBriefService::class)->regenerateToken($invitation);

    return $invitation;
}

it('lets the admin make the brief link', function () {
    $invitation = Invitation::factory()->draft()->create();

    $this->actingAs(User::factory()->create())
        ->post(route('admin.invitations.brief.link', $invitation))
        ->assertRedirect(route('admin.invitations.brief.index', $invitation));

    expect($invitation->fresh()->brief_token)->toHaveLength(InvitationBriefService::TOKEN_LENGTH);
});

it('opens the form of a draft from its link, asking what its template shows', function () {
    $invitation = invitationWithBrief(['event_date' => '2027-05-08', 'event_time' => '17:30:00']);

    $this->get(route('brief.show', $invitation->brief_token))
        ->assertOk()
        ->assertViewIs('app')
        ->assertSee('noindex, nofollow', false)
        ->assertInertia(fn (Assert $page) => $page
            ->component('brief/form')
            ->where('brief.kind', 'wedding')
            ->where('brief.fields', fn ($fields) => collect($fields)->contains('godparents') && ! collect($fields)->contains('celebrant'))
            ->where('brief.answers', ['event_date' => '2027-05-08', 'event_time' => '17:30']));
});

it('asks a video invitation only what the video shows', function () {
    $order = Order::factory()->for(Plan::factory()->ofType(PlanType::VideoInvitation))->create();
    $invitation = invitationWithBrief(['order_id' => $order->id]);

    expect(app(InvitationBriefService::class)->fields($invitation))
        ->toContain('parents', 'venues', 'photos', 'music')
        ->not->toContain('program', 'gifts', 'message', 'rsvp_whatsapp');
});

it('only asks the Exclusivo plan for notes', function () {
    $brief = app(InvitationBriefService::class);
    $basic = Order::factory()->for(Plan::factory()->withFeatures())->create();
    $exclusive = Order::factory()->for(Plan::factory()->withFeatures(PlanFeature::CustomDesign))->create();

    expect($brief->fields(invitationWithBrief(['order_id' => $basic->id])))->not->toContain('notes')
        ->and($brief->fields(invitationWithBrief(['order_id' => $exclusive->id])))->toContain('notes');
});

it('does not open the form with an unknown link, archived or for a gallery sold on its own', function () {
    $this->get(route('brief.show', str_repeat('x', 32)))->assertNotFound();

    $archived = invitationWithBrief(['status' => 'archived']);
    $this->get(route('brief.show', $archived->brief_token))->assertNotFound();

    $order = Order::factory()->for(Plan::factory()->ofType(PlanType::LiveGallery))->create();
    $galleryOnly = invitationWithBrief(['order_id' => $order->id]);
    $this->get(route('brief.show', $galleryOnly->brief_token))->assertNotFound();
});

it('saves what the client sends, keeps the photos it uses and tells the admins', function () {
    $admin = User::factory()->create();
    $invitation = invitationWithBrief();

    $kept = $this->post(route('brief.photos.store', $invitation->brief_token), ['photo' => UploadedFile::fake()->image('a.jpg')])
        ->assertCreated()
        ->json('path');
    $removed = $this->post(route('brief.photos.store', $invitation->brief_token), ['photo' => UploadedFile::fake()->image('b.jpg')])
        ->json('path');

    $this->post(route('brief.store', $invitation->brief_token), [
        'contact_name' => 'Mariana López',
        'names' => ['Mariana', 'Daniel'],
        'event_date' => '2027-05-08',
        'parents' => "Padres de la novia: María y José\nPadres del novio: Laura y Carlos",
        'godparents' => 'Padrinos de velación: Ana Torres Ruiz, Luis Gómez Peña',
        'venues' => '',
        'photos' => [$kept],
        // Not a question of the form
        'celebrant' => 'Nadie',
    ])->assertRedirect(route('brief.show', $invitation->brief_token));

    $invitation->refresh();
    expect($invitation->brief)->toEqual([
        'contact_name' => 'Mariana López',
        'names' => ['Mariana', 'Daniel'],
        'event_date' => '2027-05-08',
        'parents' => "Padres de la novia: María y José\nPadres del novio: Laura y Carlos",
        'godparents' => 'Padrinos de velación: Ana Torres Ruiz, Luis Gómez Peña',
        'photos' => [$kept],
    ])->and($invitation->brief_submitted_at)->not->toBeNull()
        ->and($invitation->content)->toBeNull();
    Storage::disk('public')->assertExists($kept)->assertMissing($removed);
    Notification::assertSentTo($admin, InvitationBriefSubmitted::class);

    $this->actingAs($admin)
        ->get(route('admin.invitations.brief.index', $invitation))
        ->assertInertia(fn (Assert $page) => $page
            ->component('invitations/brief')
            ->where('brief.answers.godparents', 'Padrinos de velación: Ana Torres Ruiz, Luis Gómez Peña')
            ->where('brief.answers.photos.0.path', $kept));
});

it('requires who fills it in and both names of a couple', function () {
    $invitation = invitationWithBrief();

    $this->post(route('brief.store', $invitation->brief_token), ['names' => ['Mariana', '']])
        ->assertSessionHasErrors(['contact_name', 'names.1']);

    expect($invitation->fresh()->brief)->toBeNull();
});

it('rejects photos that were not uploaded from the brief', function () {
    $invitation = invitationWithBrief();

    $this->post(route('brief.store', $invitation->brief_token), [
        'contact_name' => 'Mariana',
        'names' => ['Mariana', 'Daniel'],
        'photos' => ["invitations/{$invitation->id}/hero.jpg"],
    ])->assertSessionHasErrors('photos.0');
});

it('keeps the brief page from client users', function () {
    $client = Client::factory()->create();
    $invitation = invitationWithBrief(['client_id' => $client->id]);

    $this->actingAs(User::factory()->client($client)->create())
        ->get(route('admin.invitations.brief.index', $invitation))
        ->assertForbidden();
});

/** An invitation whose client sent a photo in the brief, stored at the path returned with it. */
function invitationWithBriefPhoto(array $attributes = []): array
{
    $invitation = invitationWithBrief($attributes);
    $service = app(InvitationBriefService::class);
    $path = $service->storePhoto($invitation, UploadedFile::fake()->image('a.jpg'));
    $service->submit($invitation, ['contact_name' => 'Mariana', 'names' => ['Mariana', 'Daniel'], 'photos' => [$path]]);

    return [$invitation, $path];
}

it('lets the admin delete the photos the client sent, keeping the rest', function () {
    [$invitation, $sent] = invitationWithBriefPhoto();
    $notSentYet = app(InvitationBriefService::class)->storePhoto($invitation, UploadedFile::fake()->image('b.jpg'));
    $contentPhoto = $invitation->mediaDirectory().'/hero.jpg';
    Storage::disk('public')->put($contentPhoto, 'photo');

    $this->actingAs(User::factory()->create())
        ->delete(route('admin.invitations.brief.photos.destroy', $invitation))
        ->assertRedirect(route('admin.invitations.brief.index', $invitation));

    expect($invitation->fresh()->brief)->toEqual(['contact_name' => 'Mariana', 'names' => ['Mariana', 'Daniel']]);
    Storage::disk('public')->assertMissing($sent)->assertExists([$notSentYet, $contentPhoto]);
});

it('does not let client users delete the photos of the brief', function () {
    $client = Client::factory()->create();
    [$invitation, $path] = invitationWithBriefPhoto(['client_id' => $client->id]);

    $this->actingAs(User::factory()->client($client)->create())
        ->delete(route('admin.invitations.brief.photos.destroy', $invitation))
        ->assertForbidden();

    expect($invitation->fresh()->brief['photos'])->toBe([$path]);
    Storage::disk('public')->assertExists($path);
});

it('leaves out photos deleted while the client had the form open', function () {
    [$invitation, $path] = invitationWithBriefPhoto();
    app(InvitationBriefService::class)->deletePhotos($invitation);

    $this->post(route('brief.store', $invitation->brief_token), [
        'contact_name' => 'Mariana',
        'names' => ['Mariana', 'Daniel'],
        'photos' => [$path],
    ])->assertSessionHasNoErrors();

    expect($invitation->fresh()->brief['photos'] ?? [])->toBe([]);
});
