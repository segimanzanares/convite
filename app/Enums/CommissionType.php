<?php

namespace App\Enums;

/**
 * How a partner earns from the clients they bring.
 */
enum CommissionType: string
{
    /** Convite charges the client and pays the partner a percent of the order's price once it is paid in full. */
    case Percent = 'percent';

    /**
     * The partner sells at their own price and charges the client. Convite charges the partner the base price (the
     * order's price) and the partner keeps the difference; no commission is paid.
     */
    case Resale = 'resale';
}
