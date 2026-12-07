<?php

namespace App\Http\Requests\Seating;

use App\Enums\TableShape;
use App\Models\Invitation;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * The whole seating chart as the panel saves it (see SeatingService::save). Tables are named by a key: the id of an
 * existing table, or one the panel made up for a new one, which the assignments use too.
 */
class UpdateSeatingRequest extends FormRequest
{
    /** The most tables a chart may have. */
    public const int MAX_TABLES = 200;

    public function authorize(): bool
    {
        return (bool) $this->user()?->can('manageSeating', $this->route('invitation'));
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'revision' => ['required', 'integer', 'min:0'],
            'room' => ['required', 'array'],
            'room.width' => ['required', 'integer', 'min:500', 'max:10000'],
            'room.height' => ['required', 'integer', 'min:500', 'max:10000'],
            'tables' => ['present', 'array', 'max:'.self::MAX_TABLES],
            'tables.*.key' => ['required', 'string', 'max:40', 'distinct'],
            'tables.*.label' => ['required', 'string', 'max:30'],
            'tables.*.shape' => ['required', Rule::enum(TableShape::class)],
            'tables.*.capacity' => ['required', 'integer', 'min:0', 'max:'.TableShape::Imperial->maxCapacity()],
            'tables.*.x' => ['required', 'integer', 'min:0', 'max:10000'],
            'tables.*.y' => ['required', 'integer', 'min:0', 'max:10000'],
            'tables.*.rotation' => ['required', 'integer', 'min:0', 'max:359'],
            'tables.*.options' => ['nullable', 'array'],
            'tables.*.options.one_sided' => ['sometimes', 'boolean'],
            'tables.*.options.inner_seats' => ['sometimes', 'boolean'],
            'tables.*.options.reserved' => ['sometimes', 'boolean'],
            'tables.*.options.width' => ['sometimes', 'integer', 'min:100', 'max:2000'],
            'tables.*.options.height' => ['sometimes', 'integer', 'min:100', 'max:2000'],
            'assignments' => ['present', 'array'],
            'assignments.*.guest_id' => [
                'required',
                'integer',
                Rule::exists('guests', 'id')->where('invitation_id', $this->invitation()->id),
            ],
            'assignments.*.table_key' => ['required', 'string', 'max:40'],
            'assignments.*.seats' => ['required', 'integer', 'min:1'],
        ];
    }

    /**
     * Each table's chairs must be within what its shape allows, guests only sit at tables with chairs, and no guest
     * takes more seats than their invitation has.
     *
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $seated = [];

                foreach ($this->input('tables') as $index => $table) {
                    $shape = TableShape::from($table['shape']);

                    if ($shape->hasSeats()) {
                        $seated[$table['key']] = true;

                        if ($table['capacity'] < $shape->minCapacity() || $table['capacity'] > $shape->maxCapacity()) {
                            $validator->errors()->add("tables.{$index}.capacity", __('A :label table takes from :min to :max chairs.', [
                                'label' => $table['label'],
                                'min' => $shape->minCapacity(),
                                'max' => $shape->maxCapacity(),
                            ]));
                        }
                    }
                }

                $seatsByGuest = [];

                foreach ($this->input('assignments') as $index => $assignment) {
                    if (! isset($seated[$assignment['table_key']])) {
                        $validator->errors()->add("assignments.{$index}.table_key", __('Guests can only sit at a table of the chart.'));
                    }

                    $seatsByGuest[$assignment['guest_id']] = ($seatsByGuest[$assignment['guest_id']] ?? 0) + $assignment['seats'];
                }

                $guestSeats = $this->invitation()->guests()->whereKey(array_keys($seatsByGuest))->pluck('seats', 'id');

                foreach ($seatsByGuest as $guestId => $seats) {
                    if ($seats > ($guestSeats[$guestId] ?? 0)) {
                        $validator->errors()->add('assignments', __('A guest takes more seats than their invitation has.'));

                        return;
                    }
                }
            },
        ];
    }

    private function invitation(): Invitation
    {
        return $this->route('invitation');
    }
}
