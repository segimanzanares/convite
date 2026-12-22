<?php

namespace App\Services;

use App\Enums\PlanFeature;
use App\Models\Partner;
use App\Models\PartnerPrice;
use App\Models\Plan;
use Illuminate\Support\Facades\DB;

/**
 * The prices a reselling partner sells at: their own price for each plan offered and for each extra sold on top of a
 * plan, never below Convite's (the base price, what Convite charges the partner). A plan or extra without one is not
 * offered on the partner's site.
 */
class PartnerPriceService
{
    public function __construct(private readonly OrderService $orders) {}

    /**
     * The plans offered (of every type) and the extras, each with Convite's price and the partner's, or null when the
     * partner offers none.
     *
     * @return array{plans: list<array{id: int, name: string, type: string, base_price: string, price: string|null}>, extras: list<array{feature: string, base_price: string, price: string|null}>}
     */
    public function catalog(Partner $partner): array
    {
        $prices = $this->pricesOf($partner);

        return [
            'plans' => Plan::query()->offered()->get()->map(fn (Plan $plan): array => [
                'id' => $plan->id,
                'name' => $plan->name,
                'type' => $plan->type->value,
                'base_price' => $plan->price,
                'price' => $prices['plans'][$plan->id] ?? null,
            ])->values()->all(),
            'extras' => array_map(fn (array $extra): array => [
                'feature' => $extra['feature'],
                'base_price' => $extra['price'],
                'price' => $prices['extras'][$extra['feature']] ?? null,
            ], $this->orders->extraOptions()),
        ];
    }

    /**
     * Convite's price of each plan offered, by id, and of each extra, by feature: the least a partner may sell at.
     *
     * @return array{plans: array<int, string>, extras: array<string, string>}
     */
    public function basePrices(): array
    {
        return [
            'plans' => Plan::query()->offered()->pluck('price', 'id')->all(),
            'extras' => array_column($this->orders->extraOptions(), 'price', 'feature'),
        ];
    }

    /**
     * The partner's prices, by plan id and by extra feature.
     *
     * @return array{plans: array<int, string>, extras: array<string, string>}
     */
    public function pricesOf(Partner $partner): array
    {
        $prices = $partner->relationLoaded('prices') ? $partner->prices : $partner->prices()->get();

        return [
            'plans' => $prices->whereNotNull('plan_id')->pluck('price', 'plan_id')->all(),
            'extras' => $prices->whereNotNull('feature')
                ->mapWithKeys(fn (PartnerPrice $price): array => [$price->feature->value => $price->price])
                ->all(),
        ];
    }

    /**
     * Save the partner's prices of the plans offered and the extras, sent as {id: price} and {feature: price}. An empty
     * price stops offering that plan or extra. Prices of plans no longer offered are kept, for when they are again.
     *
     * @param  array{plans?: array<int|string, string|float|null>, extras?: array<string, string|float|null>}  $data
     */
    public function update(Partner $partner, array $data): void
    {
        $base = $this->basePrices();

        DB::transaction(function () use ($partner, $data, $base): void {
            foreach (array_keys($base['plans']) as $planId) {
                $this->save($partner, ['plan_id' => $planId], $data['plans'][$planId] ?? null);
            }

            foreach (array_keys($base['extras']) as $feature) {
                $this->save($partner, ['feature' => PlanFeature::from($feature)], $data['extras'][$feature] ?? null);
            }
        });
    }

    /**
     * @param  array{plan_id: int}|array{feature: PlanFeature}  $key
     */
    private function save(Partner $partner, array $key, string|float|null $price): void
    {
        if ($price === null || $price === '') {
            $partner->prices()->where($key)->delete();

            return;
        }

        $partner->prices()->updateOrCreate($key, ['price' => number_format((float) $price, 2, '.', '')]);
    }
}
