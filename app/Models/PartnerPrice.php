<?php

namespace App\Models;

use App\Enums\PlanFeature;
use Database\Factories\PartnerPriceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * What a reselling partner sells a plan, or an extra sold on top of one, at. Never below Convite's price for it (see
 * App\Services\PartnerPriceService), and a plan or extra without one is not offered on the partner's site.
 *
 * @property int $id
 * @property int $partner_id
 * @property int|null $plan_id
 * @property PlanFeature|null $feature
 * @property string $price
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['partner_id', 'plan_id', 'feature', 'price'])]
class PartnerPrice extends Model
{
    /** @use HasFactory<PartnerPriceFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'feature' => PlanFeature::class,
            'price' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Partner, $this> */
    public function partner(): BelongsTo
    {
        return $this->belongsTo(Partner::class);
    }

    /** @return BelongsTo<Plan, $this> */
    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }
}
