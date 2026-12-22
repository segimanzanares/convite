<?php

namespace Database\Factories;

use App\Enums\CommissionType;
use App\Enums\PartnerKind;
use App\Models\Partner;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Partner>
 */
class PartnerFactory extends Factory
{
    /**
     * Define the model's default state. The code is made from the name when the partner is created.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'kind' => PartnerKind::WeddingPlanner,
            'phone' => fake()->numerify('55########'),
            'email' => fake()->unique()->safeEmail(),
            'commission_type' => CommissionType::Percent,
            'commission_percent' => '15.00',
            'discount_percent' => 10,
            'is_active' => true,
            'notes' => null,
        ];
    }

    /**
     * Indicate that the partner resells at their own price, earning no commission percent and offering no discount.
     */
    public function reseller(): static
    {
        return $this->state([
            'commission_type' => CommissionType::Resale,
            'commission_percent' => null,
            'discount_percent' => 0,
        ]);
    }

    /**
     * Indicate that the partner no longer takes part in the program.
     */
    public function inactive(): static
    {
        return $this->state(['is_active' => false]);
    }
}
