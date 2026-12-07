<?php

namespace Database\Factories;

use App\Enums\TableShape;
use App\Models\Invitation;
use App\Models\SeatingTable;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SeatingTable>
 */
class SeatingTableFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'invitation_id' => Invitation::factory(),
            'label' => (string) fake()->numberBetween(1, 30),
            'shape' => TableShape::Round,
            'capacity' => 10,
            'x' => fake()->numberBetween(200, 2200),
            'y' => fake()->numberBetween(200, 1400),
            'rotation' => 0,
            'options' => null,
        ];
    }
}
