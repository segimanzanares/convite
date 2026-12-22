<?php

namespace App\Models;

use App\Enums\CommissionStatus;
use App\Enums\CommissionType;
use App\Enums\OrderSource;
use App\Enums\OrderStatus;
use App\Enums\PlanFeature;
use App\Enums\PlanType;
use Database\Factories\OrderFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * A plan sold to a client. Its limits and features come from $plan_snapshot, never from the current plan, plus the
 * features sold on top of it ($extras, each with its price, which the order's price already includes).
 *
 * @property int $id
 * @property int $client_id
 * @property int $plan_id
 * @property string $price
 * @property array{name: string, type?: string, max_guests: int|null, max_seats_per_guest?: int|null, features: list<string>} $plan_snapshot
 * @property list<array{feature: string, price: string}>|null $extras
 * @property OrderStatus $status
 * @property OrderSource|null $source
 * @property int|null $referrer_client_id
 * @property int|null $partner_id
 * @property CommissionType|null $commission_type
 * @property string|null $commission_percent
 * @property Carbon|null $commission_paid_at
 * @property string|null $partner_price
 * @property string|null $notes
 * @property string|null $payments_sum_amount
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['client_id', 'plan_id', 'price', 'plan_snapshot', 'extras', 'status', 'source', 'referrer_client_id', 'partner_id', 'commission_type', 'commission_percent', 'commission_paid_at', 'partner_price', 'notes'])]
class Order extends Model
{
    /** @use HasFactory<OrderFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'plan_snapshot' => 'array',
            'extras' => 'array',
            'status' => OrderStatus::class,
            'source' => OrderSource::class,
            'commission_type' => CommissionType::class,
            'commission_percent' => 'decimal:2',
            'commission_paid_at' => 'datetime',
            'partner_price' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Client, $this> */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /** @return BelongsTo<Plan, $this> */
    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    /**
     * The client who recommended Convite to this order's client.
     *
     * @return BelongsTo<Client, $this>
     */
    public function referrer(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'referrer_client_id');
    }

    /**
     * The partner who brought this order's client, who earns a commission on it.
     *
     * @return BelongsTo<Partner, $this>
     */
    public function partner(): BelongsTo
    {
        return $this->belongsTo(Partner::class);
    }

    /** @return HasMany<Payment, $this> */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /** @return HasMany<OrderFile, $this> */
    public function files(): HasMany
    {
        return $this->hasMany(OrderFile::class);
    }

    /** @return HasMany<Invitation, $this> */
    public function invitations(): HasMany
    {
        return $this->hasMany(Invitation::class);
    }

    /**
     * What the order sold. Orders from before plans had a type sold web invitations.
     */
    public function type(): PlanType
    {
        return PlanType::tryFrom($this->plan_snapshot['type'] ?? '') ?? PlanType::WebInvitation;
    }

    public function hasFeature(PlanFeature $feature): bool
    {
        return in_array($feature->value, $this->features(), true);
    }

    /**
     * The features the order includes: its plan's, then the extras sold on top of it. A live gallery sold on its own is
     * that feature alone.
     *
     * @return list<string>
     */
    public function features(): array
    {
        if ($this->type() === PlanType::LiveGallery) {
            return [PlanFeature::LiveGallery->value];
        }

        return array_values(array_unique([
            ...$this->plan_snapshot['features'] ?? [],
            ...array_column($this->extras ?? [], 'feature'),
        ]));
    }

    /**
     * Whether the order includes a feature that is used from the panel, which entitles the client to users.
     */
    public function grantsPanelAccess(): bool
    {
        return collect(PlanFeature::cases())
            ->contains(fn (PlanFeature $feature) => $feature->grantsPanelAccess() && $this->hasFeature($feature));
    }

    public function maxGuests(): ?int
    {
        return $this->plan_snapshot['max_guests'] ?? null;
    }

    /**
     * The most seats each guest (a family or group) may have, or null when the plan sets no limit. Orders sold
     * before plans had this limit have no such key in their snapshot.
     */
    public function maxSeatsPerGuest(): ?int
    {
        return $this->plan_snapshot['max_seats_per_guest'] ?? null;
    }

    /**
     * The amount paid so far. Uses the `payments_sum_amount` aggregate when it was loaded with withSum().
     */
    public function amountPaid(): string
    {
        $paid = $this->payments_sum_amount ?? $this->payments()->sum('amount');

        return number_format((float) $paid, 2, '.', '');
    }

    /**
     * The price minus the payments registered so far.
     */
    public function balance(): string
    {
        return number_format((float) $this->price - (float) $this->amountPaid(), 2, '.', '');
    }

    /**
     * Whether a partner resold the order at their own price: they charged the client and Convite charges them the
     * order's price.
     */
    public function isResale(): bool
    {
        return $this->partner_id !== null && $this->commission_type === CommissionType::Resale;
    }

    /**
     * What a reselling partner keeps: what they charged their client minus the order's price. Null for other orders
     * and while their price is not recorded.
     */
    public function partnerMargin(): ?string
    {
        if (! $this->isResale() || $this->partner_price === null) {
            return null;
        }

        return number_format((float) $this->partner_price - (float) $this->price, 2, '.', '');
    }

    /**
     * The partner's commission on the order's price, or null when no partner brought it or they resold it.
     */
    public function commissionAmount(): ?string
    {
        if ($this->partner_id === null || $this->isResale() || $this->commission_percent === null) {
            return null;
        }

        return number_format(round((float) $this->price * (float) $this->commission_percent / 100, 2), 2, '.', '');
    }

    /**
     * Where the partner's commission stands: owed once the order is paid in full, until it is marked as paid. Null
     * when no partner brought the order, or they resold it.
     */
    public function commissionStatus(): ?CommissionStatus
    {
        return match (true) {
            $this->partner_id === null, $this->isResale() => null,
            $this->commission_paid_at !== null => CommissionStatus::Paid,
            $this->isPaidInFull() => CommissionStatus::Earned,
            default => CommissionStatus::Pending,
        };
    }

    /**
     * Whether the payments cover the price. A free order is never paid in full, so it owes no commission.
     */
    public function isPaidInFull(): bool
    {
        return (float) $this->price > 0 && (float) $this->balance() <= 0;
    }
}
