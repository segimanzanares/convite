<?php

namespace Database\Factories;

use App\Enums\PlanFeature;
use App\Models\Partner;
use App\Models\PartnerPrice;
use App\Models\Plan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PartnerPrice>
 */
class PartnerPriceFactory extends Factory
{
    /**
     * Define the model's default state: a reseller's price for a plan.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'partner_id' => Partner::factory()->reseller(),
            'plan_id' => Plan::factory(),
            'feature' => null,
            'price' => '2000.00',
        ];
    }

    /**
     * Indicate that the price is for an extra sold on top of a plan, instead of a plan.
     */
    public function forExtra(PlanFeature $feature): static
    {
        return $this->state(['plan_id' => null, 'feature' => $feature]);
    }
}
