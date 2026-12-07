<?php

namespace App\Services;

use App\Enums\PlanFeature;
use App\Enums\TableShape;
use App\Models\Guest;
use App\Models\Invitation;
use App\Models\SeatingTable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * The seating chart: a plan of the venue with its tables, where each guest (a family or group) sits at one table, or
 * at several when it does not fit at one, with how many of its seats at each. The panel edits the whole plan at once
 * and saves it in one request. Each guest's table_label follows the chart, so the passes, the door and the RSVP export
 * keep naming the table.
 */
class SeatingService
{
    /** Longest table_label a guest may have (see GuestValidationRules). */
    private const int TABLE_LABEL_LENGTH = 50;

    /** Distance between the tables the chart starts with, in centimetres. */
    private const int STARTING_SPACING = 400;

    /** How many tables the chart starts with per row. */
    private const int STARTING_COLUMNS = 5;

    /**
     * The chart as the panel edits it: the venue's size, its tables, where each guest sits, the guests with their
     * answers, and the seats each shape allows. The first time, the chart starts with a round table for each table
     * the guest list already named.
     *
     * @return array{revision: int, room: array{width: int, height: int}, tables: list<array<string, mixed>>, assignments: list<array{guest_id: int, table_id: int, seats: int}>, guests: list<array<string, mixed>>, groups: list<string>, shapes: list<array{value: string, has_seats: bool, default: int, min: int, max: int}>}
     */
    public function chart(Invitation $invitation): array
    {
        if (! $invitation->seatingTables()->exists()) {
            $this->startFromTableLabels($invitation);
        }

        $tables = $invitation->seatingTables()->with('guests:id')->orderBy('id')->get();
        $guests = $invitation->guests()->with('rsvp')->orderBy('name')->orderBy('id')->get();

        return [
            // The revision the panel bases its next save on (see save)
            'revision' => $invitation->seating_revision,
            'room' => ['width' => $invitation->seating_width, 'height' => $invitation->seating_height],
            'tables' => $tables->map($this->tableData(...))->values()->all(),
            'assignments' => $tables->flatMap(fn (SeatingTable $table): Collection => $table->guests->map(fn (Guest $guest): array => [
                'guest_id' => $guest->id,
                'table_id' => $table->id,
                'seats' => (int) $guest->pivot->seats,
            ]))->values()->all(),
            'guests' => $guests->map(fn (Guest $guest): array => [
                'id' => $guest->id,
                'name' => $guest->name,
                'seats' => $guest->seats,
                'group' => $guest->group_name,
                'rsvp' => $guest->rsvp ? [
                    'attending' => $guest->rsvp->attending,
                    'seats_confirmed' => $guest->rsvp->seats_confirmed,
                ] : null,
            ])->values()->all(),
            'groups' => app(GuestService::class)->groupSuggestions($invitation),
            'shapes' => $this->shapes(),
        ];
    }

    /**
     * The seats each shape allows, as the panel offers them and UpdateSeatingRequest checks them.
     *
     * @return list<array{value: string, has_seats: bool, default: int, min: int, max: int}>
     */
    public function shapes(): array
    {
        return array_map(fn (TableShape $shape): array => [
            'value' => $shape->value,
            'has_seats' => $shape->hasSeats(),
            'default' => $shape->defaultCapacity(),
            'min' => $shape->minCapacity(),
            'max' => $shape->maxCapacity(),
        ], TableShape::cases());
    }

    /**
     * The venue and its tables, without who sits where, as the door's map draws them; null when the plan does not
     * include the chart or it has no tables.
     *
     * @return array{room: array{width: int, height: int}, tables: list<array<string, mixed>>}|null
     */
    public function plan(Invitation $invitation): ?array
    {
        if (! $invitation->hasFeature(PlanFeature::Seating)) {
            return null;
        }

        $tables = $invitation->seatingTables()->orderBy('id')->get();

        if ($tables->isEmpty()) {
            return null;
        }

        return [
            'room' => ['width' => $invitation->seating_width, 'height' => $invitation->seating_height],
            'tables' => $tables->map($this->tableData(...))->values()->all(),
        ];
    }

    /**
     * The tables a guest's personalized link names ("4", or "4" and "5" when the group is split), or null while it
     * names none: the plan does not include the chart, the guest has no table or said they would not come, or the
     * event is more than convite.guest_table_days_before days away, since the chart may still change.
     *
     * @return list<string>|null
     */
    public function guestTables(Guest $guest): ?array
    {
        $invitation = $guest->invitation;

        if (! $invitation->hasFeature(PlanFeature::Seating) || $invitation->event_date === null) {
            return null;
        }

        $showsFrom = $invitation->event_date->toImmutable()
            ->subDays(config('convite.guest_table_days_before'))
            ->startOfDay();

        if (now()->lt($showsFrom) || $guest->rsvp()->where('attending', false)->exists()) {
            return null;
        }

        $labels = $guest->seatingTables()->orderBy('seating_tables.id')->pluck('label')->unique()->values()->all();

        return $labels === [] ? null : $labels;
    }

    /**
     * Replace the chart with the one the panel sends: tables whose key is the id of one of the invitation's tables are
     * updated, the others are created, and the tables left out are deleted along with who sat at them. Returns the
     * saved chart and the id each new table got, by the key the panel gave it, or null when the chart changed since the
     * revision the panel based it on (someone else saved it, or an import seated guests), so it is not overwritten
     * unawares: the panel then offers to load the current chart or to save its own over it, based on the new revision.
     *
     * @param  array{revision: int, room: array{width: int, height: int}, tables: list<array{key: string, label: string, shape: string, capacity: int, x: int, y: int, rotation: int, options?: array<string, mixed>|null}>, assignments: list<array{guest_id: int, table_key: string, seats: int}>}  $data
     * @return array{chart: array<string, mixed>, keys: array<string, int>}|null
     */
    public function save(Invitation $invitation, array $data): ?array
    {
        $keys = DB::transaction(function () use ($invitation, $data): ?array {
            $revision = (int) Invitation::query()->whereKey($invitation->id)->lockForUpdate()->value('seating_revision');

            if ($revision !== (int) $data['revision']) {
                return null;
            }

            $width = $data['room']['width'];
            $height = $data['room']['height'];
            $invitation->forceFill([
                'seating_width' => $width,
                'seating_height' => $height,
                'seating_revision' => $revision + 1,
            ])->save();

            $existing = $invitation->seatingTables()->get()->keyBy('id');
            $keys = [];

            foreach ($data['tables'] as $row) {
                $shape = TableShape::from($row['shape']);
                $attributes = [
                    'label' => $row['label'],
                    'shape' => $shape,
                    'capacity' => $shape->hasSeats() ? $row['capacity'] : 0,
                    'x' => min($row['x'], $width),
                    'y' => min($row['y'], $height),
                    'rotation' => $row['rotation'] % 360,
                    'options' => $this->options($shape, $row['options'] ?? []),
                ];

                $table = ctype_digit($row['key']) ? $existing->get((int) $row['key']) : null;

                if ($table) {
                    $table->update($attributes);
                } else {
                    $table = $invitation->seatingTables()->create($attributes);
                }

                $keys[$row['key']] = $table->id;
            }

            $invitation->seatingTables()->whereNotIn('id', array_values($keys))->delete();

            DB::table('guest_seating_table')->whereIn('seating_table_id', array_values($keys))->delete();
            DB::table('guest_seating_table')->insert(
                collect($data['assignments'])
                    ->groupBy(fn (array $row): string => $row['guest_id'].'-'.$keys[$row['table_key']])
                    ->map(fn (Collection $rows): array => [
                        'guest_id' => $rows->first()['guest_id'],
                        'seating_table_id' => $keys[$rows->first()['table_key']],
                        'seats' => $rows->sum('seats'),
                    ])
                    ->values()
                    ->all(),
            );

            $this->syncTableLabels($invitation);

            return $keys;
        });

        return $keys === null ? null : ['chart' => $this->chart($invitation->refresh()), 'keys' => $keys];
    }

    /**
     * Name on each guest the tables they sit at ("4", or "4, 5" when the group is split), or none when they have no
     * table, so the passes, the door and the RSVP export follow the chart.
     */
    public function syncTableLabels(Invitation $invitation): void
    {
        $invitation->guests()
            ->with(['seatingTables' => fn ($query) => $query->orderBy('seating_tables.id')])
            ->get()
            ->each(function (Guest $guest): void {
                $labels = $guest->seatingTables->pluck('label')->unique()->implode(', ');

                $guest->forceFill([
                    'table_label' => $labels === '' ? null : mb_substr($labels, 0, self::TABLE_LABEL_LENGTH),
                ])->save();
            });
    }

    /**
     * Start the chart with a table for each table the guest list already names (typed or imported before the chart
     * existed), with those guests seated at it, in rows across the venue.
     */
    private function startFromTableLabels(Invitation $invitation): void
    {
        $groups = $invitation->guests()
            ->whereNotNull('table_label')
            ->where('table_label', '!=', '')
            ->orderBy('id')
            ->get()
            ->groupBy(fn (Guest $guest): string => $this->tableKey($guest->table_label))
            ->sortKeys(SORT_NATURAL);

        if ($groups->isEmpty()) {
            return;
        }

        DB::transaction(function () use ($invitation, $groups): void {
            $rows = (int) ceil($groups->count() / self::STARTING_COLUMNS);
            $invitation->forceFill([
                'seating_height' => max($invitation->seating_height, $rows * self::STARTING_SPACING + 200),
            ])->save();

            $groups->values()->each(function (Collection $guests, int $index) use ($invitation): void {
                $table = $this->createTableFor(
                    $invitation,
                    $guests,
                    300 + ($index % self::STARTING_COLUMNS) * self::STARTING_SPACING,
                    300 + intdiv($index, self::STARTING_COLUMNS) * self::STARTING_SPACING,
                );

                $table->guests()->attach($this->seatsOf($guests));
            });
        });
    }

    /**
     * Seat guests just added to a chart that already has tables (an imported list) at the table their table_label
     * names, matching it whatever its case and with or without "Mesa" ("Mesa 5" is table "5"). A table the chart
     * lacks is created where the plan has room. Without tables yet, there is nothing to do: the chart starts from the
     * guests' table_label when it is first opened.
     *
     * @param  iterable<Guest>  $guests
     */
    public function seatByTableLabel(Invitation $invitation, iterable $guests): void
    {
        $labelled = collect($guests)
            ->filter(fn (Guest $guest): bool => trim((string) $guest->table_label) !== '')
            ->groupBy(fn (Guest $guest): string => $this->tableKey($guest->table_label));

        if (! $invitation->hasFeature(PlanFeature::Seating) || $labelled->isEmpty() || ! $invitation->seatingTables()->exists()) {
            return;
        }

        DB::transaction(function () use ($invitation, $labelled): void {
            Invitation::query()->whereKey($invitation->id)->lockForUpdate()->first();

            $tables = $invitation->seatingTables()->get();
            $byKey = $tables
                ->filter(fn (SeatingTable $table): bool => $table->shape->hasSeats())
                ->keyBy(fn (SeatingTable $table): string => $this->tableKey($table->label));

            foreach ($labelled as $key => $guests) {
                $table = $byKey->get($key);

                if (! $table) {
                    [$x, $y] = $this->freeSpot($invitation, $tables);
                    $table = $this->createTableFor($invitation, $guests, $x, $y);
                    $tables->push($table);
                    $byKey->put($key, $table);
                }

                $table->guests()->syncWithoutDetaching($this->seatsOf($guests));
            }

            $invitation->increment('seating_revision');
            $this->syncTableLabels($invitation);
        });
    }

    /**
     * A table for the guests that share a table_label, big enough for them: round, or rectangular when they do not
     * fit at one.
     *
     * @param  Collection<int, Guest>  $guests
     */
    private function createTableFor(Invitation $invitation, Collection $guests, int $x, int $y): SeatingTable
    {
        $seats = (int) $guests->sum('seats');
        $shape = $seats > TableShape::Round->maxCapacity() ? TableShape::Rectangular : TableShape::Round;

        return $invitation->seatingTables()->create([
            'label' => mb_substr(preg_replace('/^mesa\s+/iu', '', trim($guests->first()->table_label)), 0, 30),
            'shape' => $shape,
            'capacity' => max($shape->defaultCapacity(), min($seats, $shape->maxCapacity())),
            'x' => $x,
            'y' => $y,
            'rotation' => 0,
        ]);
    }

    /**
     * The first point of a grid over the venue far enough from every table, or its centre when it is full.
     *
     * @param  Collection<int, SeatingTable>  $tables
     * @return array{0: int, 1: int}
     */
    private function freeSpot(Invitation $invitation, Collection $tables): array
    {
        for ($y = 300; $y < $invitation->seating_height; $y += self::STARTING_SPACING) {
            for ($x = 300; $x < $invitation->seating_width; $x += self::STARTING_SPACING) {
                if ($tables->every(fn (SeatingTable $table): bool => hypot($table->x - $x, $table->y - $y) >= self::STARTING_SPACING - 50)) {
                    return [$x, $y];
                }
            }
        }

        return [intdiv($invitation->seating_width, 2), intdiv($invitation->seating_height, 2)];
    }

    /**
     * How a table_label or a table's label is compared: without case, spaces or a leading "Mesa".
     */
    private function tableKey(string $label): string
    {
        return mb_strtolower(preg_replace('/^mesa\s+/iu', '', trim($label)));
    }

    /**
     * Each guest's id with all their seats, to attach them to a table.
     *
     * @param  Collection<int, Guest>  $guests
     * @return array<int, array{seats: int}>
     */
    private function seatsOf(Collection $guests): array
    {
        return $guests->mapWithKeys(fn (Guest $guest): array => [$guest->id => ['seats' => $guest->seats]])->all();
    }

    /**
     * A table as the panel and the door draw it.
     *
     * @return array<string, mixed>
     */
    private function tableData(SeatingTable $table): array
    {
        return [
            'id' => $table->id,
            'label' => $table->label,
            'shape' => $table->shape->value,
            'capacity' => $table->capacity,
            'x' => $table->x,
            'y' => $table->y,
            'rotation' => $table->rotation,
            'options' => (object) ($table->options ?? []),
        ];
    }

    /**
     * Keep only the options the shape uses: chairs on one side for the long tables, inside the U for the horseshoe,
     * the size of the parts of the venue without chairs, and whether a table with chairs is reserved (the automatic
     * arrangement leaves it alone).
     *
     * @param  array<string, mixed>  $options
     * @return array<string, bool|int>|null
     */
    private function options(TableShape $shape, array $options): ?array
    {
        $kept = match ($shape) {
            TableShape::Rectangular, TableShape::Imperial => ['one_sided' => (bool) ($options['one_sided'] ?? false)],
            TableShape::UShape => ['inner_seats' => (bool) ($options['inner_seats'] ?? true)],
            TableShape::Round, TableShape::Square => [],
            TableShape::DanceFloor, TableShape::Stage => array_filter([
                'width' => isset($options['width']) ? (int) $options['width'] : null,
                'height' => isset($options['height']) ? (int) $options['height'] : null,
            ], fn (?int $value): bool => $value !== null),
        };

        if ($shape->hasSeats() && ($options['reserved'] ?? false)) {
            $kept['reserved'] = true;
        }

        return $kept === [] ? null : $kept;
    }
}
