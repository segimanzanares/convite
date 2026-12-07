<?php

namespace App\Models;

use App\Enums\TableShape;
use Database\Factories\SeatingTableFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Carbon;

/**
 * A table (or a part of the venue without chairs, like the dance floor) on an invitation's seating chart. Guests sit
 * at it as a whole family or group, and a large one may be split across tables: the pivot's seats say how many of
 * them sit at each one (see SeatingService).
 *
 * @property int $id
 * @property int $invitation_id
 * @property string $label
 * @property TableShape $shape
 * @property int $capacity
 * @property int $x
 * @property int $y
 * @property int $rotation
 * @property array{one_sided?: bool, inner_seats?: bool, reserved?: bool, width?: int, height?: int}|null $options
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['label', 'shape', 'capacity', 'x', 'y', 'rotation', 'options'])]
class SeatingTable extends Model
{
    /** @use HasFactory<SeatingTableFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'shape' => TableShape::class,
            'capacity' => 'integer',
            'x' => 'integer',
            'y' => 'integer',
            'rotation' => 'integer',
            'options' => 'array',
        ];
    }

    /** @return BelongsTo<Invitation, $this> */
    public function invitation(): BelongsTo
    {
        return $this->belongsTo(Invitation::class);
    }

    /** @return BelongsToMany<Guest, $this> */
    public function guests(): BelongsToMany
    {
        return $this->belongsToMany(Guest::class)->withPivot('seats');
    }
}
