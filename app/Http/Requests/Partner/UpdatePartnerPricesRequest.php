<?php

namespace App\Http\Requests\Partner;

use App\Models\Plan;
use App\Services\PartnerPriceService;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePartnerPricesRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('managePrices', $this->route('partner'));
    }

    /**
     * Each plan offered and each extra takes an optional price, never below Convite's: what Convite charges the partner.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $base = app(PartnerPriceService::class)->basePrices();
        $rules = ['plans' => ['nullable', 'array'], 'extras' => ['nullable', 'array']];

        foreach ($base['plans'] as $planId => $price) {
            $rules["plans.{$planId}"] = ['nullable', 'numeric', 'min:'.$price, 'max:99999999.99'];
        }

        foreach ($base['extras'] as $feature => $price) {
            $rules["extras.{$feature}"] = ['nullable', 'numeric', 'min:'.$price, 'max:99999999.99'];
        }

        return $rules;
    }

    /**
     * The errors name the plan, e.g. "El precio de Premium debe ser al menos 2000".
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return Plan::query()->offered()->pluck('name', 'id')
            ->mapWithKeys(fn (string $name, int $id): array => ["plans.{$id}" => __('the price of :plan', ['plan' => $name])])
            ->all();
    }
}
