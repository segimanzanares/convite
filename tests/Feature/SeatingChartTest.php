<?php

use App\Enums\PlanFeature;
use App\Enums\TableShape;
use App\Models\Guest;
use App\Models\Invitation;
use App\Models\Order;
use App\Models\Plan;
use App\Models\Rsvp;
use App\Models\SeatingTable;
use App\Models\User;
use App\Services\SeatingService;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * An invitation whose plan includes the guest list and the seating chart.
 */
function invitationWithSeating(): Invitation
{
    return Invitation::factory()
        ->forOrder(Order::factory()->for(Plan::factory()->withFeatures(PlanFeature::GuestManagement, PlanFeature::Seating))->create())
        ->create();
}

/**
 * A table as the panel sends it.
 *
 * @return array<string, mixed>
 */
function tableRow(string $key, array $attributes = []): array
{
    return [
        'key' => $key,
        'label' => '1',
        'shape' => 'round',
        'capacity' => 10,
        'x' => 400,
        'y' => 400,
        'rotation' => 0,
        'options' => [],
        ...$attributes,
    ];
}

/**
 * Save the chart as the panel does, based on the invitation's current revision unless another is given.
 */
function saveChart(Invitation $invitation, array $tables, array $assignments = [], ?User $user = null, ?int $revision = null): TestResponse
{
    return test()->actingAs($user ?? User::factory()->create())->putJson(route('admin.invitations.seating.update', $invitation), [
        'revision' => $revision ?? $invitation->fresh()->seating_revision,
        'room' => ['width' => 2400, 'height' => 1600],
        'tables' => $tables,
        'assignments' => $assignments,
    ]);
}

it('shows the chart with the guests and their answers', function () {
    $invitation = invitationWithSeating();
    $guest = Guest::factory()->for($invitation)->create(['name' => 'Familia Pérez', 'seats' => 4, 'group_name' => 'Familia de la novia']);
    Rsvp::factory()->forGuest($guest)->create(['attending' => true, 'seats_confirmed' => 3]);
    $table = SeatingTable::factory()->for($invitation)->create(['label' => '5']);
    $table->guests()->attach($guest, ['seats' => 3]);

    $this->actingAs(User::factory()->create())
        ->get(route('admin.invitations.seating.index', $invitation))
        ->assertInertia(fn (Assert $page) => $page
            ->component('seating/index')
            ->where('seating.room', ['width' => 2400, 'height' => 1600])
            ->where('seating.tables.0.label', '5')
            ->where('seating.assignments.0', ['guest_id' => $guest->id, 'table_id' => $table->id, 'seats' => 3])
            ->where('seating.guests.0.name', 'Familia Pérez')
            ->where('seating.guests.0.group', 'Familia de la novia')
            ->where('seating.guests.0.rsvp', ['attending' => true, 'seats_confirmed' => 3])
            ->where('seating.groups.0', 'Familia de la novia')
            ->has('seating.shapes', count(TableShape::cases())));
});

it('only exists when the plan includes the seating chart', function () {
    $invitation = Invitation::factory()
        ->forOrder(Order::factory()->for(Plan::factory()->withFeatures(PlanFeature::GuestManagement))->create())
        ->create();

    $this->actingAs(User::factory()->create())
        ->get(route('admin.invitations.seating.index', $invitation))
        ->assertNotFound();
});

it('lets the client arrange their own chart, not another client\'s', function () {
    $invitation = invitationWithSeating();

    $this->actingAs(User::factory()->client($invitation->client)->create())
        ->get(route('admin.invitations.seating.index', $invitation))
        ->assertOk();

    saveChart($invitation, [tableRow('new-1')], user: User::factory()->client()->create())->assertForbidden();
    expect($invitation->seatingTables()->count())->toBe(0);
});

it('saves the tables and seats the guests, naming their table on the guest', function () {
    $invitation = invitationWithSeating();
    $family = Guest::factory()->for($invitation)->create(['seats' => 12]);
    $couple = Guest::factory()->for($invitation)->create(['seats' => 2]);

    $response = saveChart($invitation, [
        tableRow('new-1', ['label' => '1']),
        tableRow('new-2', ['label' => '2']),
        tableRow('new-3', ['label' => 'Pista', 'shape' => 'dance_floor', 'capacity' => 0, 'options' => ['width' => 500, 'height' => 400]]),
    ], [
        ['guest_id' => $family->id, 'table_key' => 'new-1', 'seats' => 10],
        ['guest_id' => $family->id, 'table_key' => 'new-2', 'seats' => 2],
        ['guest_id' => $couple->id, 'table_key' => 'new-2', 'seats' => 2],
    ])->assertOk();

    $first = $invitation->seatingTables()->where('label', '1')->sole();
    $floor = $invitation->seatingTables()->where('label', 'Pista')->sole();
    $response->assertJsonPath('keys.new-1', $first->id)->assertJsonCount(3, 'chart.tables');

    expect($floor)->shape->toBe(TableShape::DanceFloor)->options->toBe(['width' => 500, 'height' => 400])
        ->and($first->guests()->sole()->pivot->seats)->toBe(10)
        ->and($family->fresh()->table_label)->toBe('1, 2')
        ->and($couple->fresh()->table_label)->toBe('2');
});

it('updates the tables it keeps and deletes the ones left out, with who sat there', function () {
    $invitation = invitationWithSeating();
    $guest = Guest::factory()->for($invitation)->create(['seats' => 2]);
    $kept = SeatingTable::factory()->for($invitation)->create(['label' => '1']);
    $removed = SeatingTable::factory()->for($invitation)->create(['label' => '2']);
    $removed->guests()->attach($guest, ['seats' => 2]);
    $guest->update(['table_label' => '2']);

    saveChart($invitation, [
        tableRow((string) $kept->id, ['label' => 'Novios', 'shape' => 'imperial', 'capacity' => 20, 'rotation' => 90, 'options' => ['one_sided' => true]]),
    ])->assertOk();

    $this->assertModelMissing($removed);
    expect($kept->fresh())
        ->label->toBe('Novios')
        ->shape->toBe(TableShape::Imperial)
        ->rotation->toBe(90)
        ->options->toBe(['one_sided' => true])
        ->and($guest->fresh()->table_label)->toBeNull();
});

it('does not seat more people than a guest\'s invitation has', function () {
    $invitation = invitationWithSeating();
    $guest = Guest::factory()->for($invitation)->create(['seats' => 3]);

    saveChart($invitation, [tableRow('a'), tableRow('b', ['label' => '2'])], [
        ['guest_id' => $guest->id, 'table_key' => 'a', 'seats' => 2],
        ['guest_id' => $guest->id, 'table_key' => 'b', 'seats' => 2],
    ])->assertJsonValidationErrorFor('assignments');

    expect($invitation->seatingTables()->count())->toBe(0);
});

it('keeps a table reserved from the automatic arrangement, only when it has chairs', function () {
    $invitation = invitationWithSeating();

    saveChart($invitation, [
        tableRow('round', ['options' => ['reserved' => true]]),
        tableRow('head', ['label' => 'Novios', 'shape' => 'rectangular', 'capacity' => 8, 'options' => ['one_sided' => true, 'reserved' => true]]),
        tableRow('free', ['label' => '2', 'options' => ['reserved' => false]]),
        tableRow('stage', ['label' => 'Escenario', 'shape' => 'stage', 'capacity' => 0, 'options' => ['reserved' => true]]),
    ])->assertOk();

    expect($invitation->seatingTables()->orderBy('id')->pluck('options')->all())->toEqual([
        ['reserved' => true],
        ['one_sided' => true, 'reserved' => true],
        null,
        null,
    ]);
});

it('keeps each shape within its chairs and guests at tables with chairs', function () {
    $invitation = invitationWithSeating();
    $guest = Guest::factory()->for($invitation)->create(['seats' => 2]);

    saveChart($invitation, [tableRow('a', ['capacity' => 20])])->assertJsonValidationErrorFor('tables.0.capacity');

    saveChart($invitation, [tableRow('floor', ['shape' => 'dance_floor', 'capacity' => 0])], [
        ['guest_id' => $guest->id, 'table_key' => 'floor', 'seats' => 2],
    ])->assertJsonValidationErrorFor('assignments.0.table_key');
});

it('does not seat the guests of another invitation', function () {
    $invitation = invitationWithSeating();
    $stranger = Guest::factory()->for(invitationWithSeating())->create(['seats' => 2]);

    saveChart($invitation, [tableRow('a')], [
        ['guest_id' => $stranger->id, 'table_key' => 'a', 'seats' => 2],
    ])->assertJsonValidationErrorFor('assignments.0.guest_id');
});

it('starts the chart with the tables the guest list already named', function () {
    $invitation = invitationWithSeating();
    $first = Guest::factory()->for($invitation)->create(['seats' => 4, 'table_label' => '3']);
    $second = Guest::factory()->for($invitation)->create(['seats' => 2, 'table_label' => '3']);
    Guest::factory()->for($invitation)->create(['table_label' => null]);

    $this->actingAs(User::factory()->create())
        ->get(route('admin.invitations.seating.index', $invitation))
        ->assertInertia(fn (Assert $page) => $page
            ->has('seating.tables', 1)
            ->where('seating.tables.0.label', '3')
            ->where('seating.tables.0.shape', 'round')
            ->has('seating.assignments', 2));

    expect($invitation->seatingTables()->sole()->guests()->pluck('guests.id')->sort()->values()->all())
        ->toBe([$first->id, $second->id]);
});

it('requires the guest list for plans with the seating chart', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('admin.plans.store'), [
            ...Plan::factory()->make()->only(['name', 'slug', 'type', 'price', 'sort_order']),
            'type' => 'web_invitation',
            'features' => [PlanFeature::Seating->value],
        ])
        ->assertSessionHasErrors('features');
});

it('adds the seating chart to the Premium and Exclusivo plans and to the orders already sold with them', function () {
    $migration = require database_path('migrations/2026_12_07_125612_add_seating_feature_to_premium_plans.php');
    $premium = Plan::factory()->withFeatures(PlanFeature::GuestManagement)->create([
        'slug' => 'premium',
        'description' => 'Todo lo del plan Estándar, más lista de invitados con enlaces personalizados, confirmaciones en línea y libro de buenos deseos descargable en PDF.',
    ]);
    $exclusivo = Plan::factory()->withFeatures(PlanFeature::GuestManagement)->create(['slug' => 'exclusivo', 'description' => 'Escrita en el panel']);
    $basico = Plan::factory()->create(['slug' => 'basico']);
    $sold = Order::factory()->for($premium)->create();
    $basicOrder = Order::factory()->for($basico)->create();

    $migration->up();

    expect($premium->fresh()->features->all())->toContain(PlanFeature::Seating)
        ->and($premium->fresh()->description)->toContain('croquis de mesas')
        ->and($exclusivo->fresh()->features->all())->toContain(PlanFeature::Seating)
        ->and($exclusivo->fresh()->description)->toBe('Escrita en el panel')
        ->and($basico->fresh()->features->all())->not->toContain(PlanFeature::Seating)
        ->and($sold->fresh()->hasFeature(PlanFeature::Seating))->toBeTrue()
        ->and($basicOrder->fresh()->hasFeature(PlanFeature::Seating))->toBeFalse();

    $migration->down();

    expect($premium->fresh()->features->all())->not->toContain(PlanFeature::Seating)
        ->and($premium->fresh()->description)->not->toContain('croquis')
        ->and($sold->fresh()->hasFeature(PlanFeature::Seating))->toBeFalse();
});

it('seats imported guests at the chart\'s table their row names, creating the tables it lacks', function () {
    $invitation = invitationWithSeating();
    $five = SeatingTable::factory()->for($invitation)->create(['label' => '5', 'x' => 300, 'y' => 300]);
    $seated = Guest::factory()->for($invitation)->create(['name' => 'Abuelos', 'seats' => 2]);
    $five->guests()->attach($seated, ['seats' => 2]);

    $this->actingAs(User::factory()->create())
        ->post(route('admin.invitations.guests.import.store', $invitation), [
            'rows' => [
                ['name' => 'Familia Ruiz', 'seats' => 4, 'table_label' => 'Mesa 5'],
                ['name' => 'Los primos', 'seats' => 3, 'table_label' => 'Primos'],
                ['name' => 'Carlos', 'seats' => 1],
            ],
        ])
        ->assertRedirect(route('admin.invitations.guests.index', $invitation));

    $primos = $invitation->seatingTables()->where('label', 'Primos')->sole();

    expect($five->guests()->pluck('name')->sort()->values()->all())->toBe(['Abuelos', 'Familia Ruiz'])
        ->and($invitation->guests()->where('name', 'Familia Ruiz')->value('table_label'))->toBe('5')
        ->and($primos->guests()->sole()->pivot->seats)->toBe(3)
        ->and([$primos->x, $primos->y])->not->toBe([300, 300])
        ->and($invitation->guests()->where('name', 'Carlos')->value('table_label'))->toBeNull()
        ->and($seated->fresh()->table_label)->toBe('5');
});

it('leaves imported tables to the first opening of a chart without tables', function () {
    $invitation = invitationWithSeating();

    $this->actingAs(User::factory()->create())
        ->post(route('admin.invitations.guests.import.store', $invitation), [
            'rows' => [['name' => 'Familia Ruiz', 'seats' => 4, 'table_label' => '7']],
        ]);

    expect($invitation->seatingTables()->count())->toBe(0)
        ->and($invitation->guests()->sole()->table_label)->toBe('7');
});

it('prints the chart and the "Encuentra tu mesa" board, counting as the chart did', function (string $route, string $component) {
    $invitation = invitationWithSeating();
    SeatingTable::factory()->for($invitation)->create(['label' => '5']);

    $this->actingAs(User::factory()->client($invitation->client)->create())
        ->get(route($route, [$invitation, 'mode' => 'invited']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component($component)
            ->where('mode', 'invited')
            ->where('seating.tables.0.label', '5'));

    $this->get(route($route, [$invitation, 'mode' => 'other']))
        ->assertInertia(fn (Assert $page) => $page->where('mode', 'rsvp'));

    $this->actingAs(User::factory()->client()->create())
        ->get(route($route, $invitation))
        ->assertForbidden();
})->with([
    'chart' => ['admin.invitations.seating.print', 'print/seating-chart'],
    'board' => ['admin.invitations.seating.board', 'print/seating-board'],
]);

it('names the guest\'s tables on their personalized link from a week before the event', function () {
    $invitation = invitationWithSeating();
    $invitation->update(['event_date' => today()->addDays(10)]);
    $guest = Guest::factory()->for($invitation)->create(['seats' => 6]);
    SeatingTable::factory()->for($invitation)->create(['label' => '4'])->guests()->attach($guest, ['seats' => 4]);
    SeatingTable::factory()->for($invitation)->create(['label' => '5'])->guests()->attach($guest, ['seats' => 2]);

    $this->get($guest->url())->assertInertia(fn (Assert $page) => $page->where('guest.tables', null));

    $this->travelTo(today()->addDays(3));
    $this->get($guest->url())->assertInertia(fn (Assert $page) => $page->where('guest.tables', ['4', '5']));
});

it('does not name a table on the link of a guest who will not come or a plan without the chart', function () {
    $invitation = invitationWithSeating();
    $invitation->update(['event_date' => today()->addDays(2)]);
    $declined = Guest::factory()->for($invitation)->create();
    Rsvp::factory()->forGuest($declined)->declined()->create();
    SeatingTable::factory()->for($invitation)->create(['label' => '4'])->guests()->attach($declined, ['seats' => 1]);

    $withoutChart = Invitation::factory()
        ->forOrder(Order::factory()->for(Plan::factory()->withFeatures(PlanFeature::GuestManagement))->create())
        ->create(['event_date' => today()->addDays(2)]);
    $guest = Guest::factory()->for($withoutChart)->create(['table_label' => '4']);

    $this->get($declined->url())->assertInertia(fn (Assert $page) => $page->where('guest.tables', null));
    $this->get($guest->url())->assertInertia(fn (Assert $page) => $page->where('guest.tables', null));
});

it('turns down a save based on a chart that changed since, answering with the current one', function () {
    $invitation = invitationWithSeating();

    saveChart($invitation, [tableRow('new-1', ['label' => '1'])], revision: 0)
        ->assertOk()
        ->assertJsonPath('chart.revision', 1);

    // Someone who opened the chart before that save
    saveChart($invitation, [tableRow('new-1', ['label' => '9'])], revision: 0)
        ->assertConflict()
        ->assertJsonPath('chart.revision', 1)
        ->assertJsonPath('chart.tables.0.label', '1');

    expect($invitation->seatingTables()->pluck('label')->all())->toBe(['1']);

    // Saving theirs over it, based on the revision the conflict answered with
    saveChart($invitation, [tableRow('new-1', ['label' => '9'])], revision: 1)->assertOk();

    expect($invitation->seatingTables()->pluck('label')->all())->toBe(['9'])
        ->and($invitation->fresh()->seating_revision)->toBe(2);
});

it('counts the guests an import seats as a change to the chart', function () {
    $invitation = invitationWithSeating();
    SeatingTable::factory()->for($invitation)->create(['label' => '1']);
    $guest = Guest::factory()->for($invitation)->create(['table_label' => '1']);

    app(SeatingService::class)->seatByTableLabel($invitation, [$guest]);

    expect($invitation->fresh()->seating_revision)->toBe(1);
});
