<?php

namespace App\Enums;

/**
 * What a piece of the seating chart is: a table of one of the usual shapes for an event, or a part of the venue
 * without chairs (the dance floor, the stage) drawn only to find one's way. Where each chair goes is worked out from
 * the shape and the capacity (resources/js/app/lib/seating.ts), never stored.
 */
enum TableShape: string
{
    case Round = 'round';
    case Square = 'square';
    case Rectangular = 'rectangular';
    case Imperial = 'imperial';
    case UShape = 'u_shape';
    case DanceFloor = 'dance_floor';
    case Stage = 'stage';

    /**
     * Whether guests sit at it.
     */
    public function hasSeats(): bool
    {
        return ! in_array($this, [self::DanceFloor, self::Stage], true);
    }

    /**
     * The chairs a new table of this shape gets.
     */
    public function defaultCapacity(): int
    {
        return match ($this) {
            self::Round => 10,
            self::Square => 8,
            self::Rectangular => 12,
            self::Imperial, self::UShape => 24,
            self::DanceFloor, self::Stage => 0,
        };
    }

    public function minCapacity(): int
    {
        return match ($this) {
            self::Round, self::Square, self::Rectangular => 4,
            self::Imperial => 8,
            self::UShape => 10,
            self::DanceFloor, self::Stage => 0,
        };
    }

    public function maxCapacity(): int
    {
        return match ($this) {
            self::Round => 14,
            self::Square => 12,
            self::Rectangular => 30,
            self::Imperial => 70,
            self::UShape => 50,
            self::DanceFloor, self::Stage => 0,
        };
    }
}
