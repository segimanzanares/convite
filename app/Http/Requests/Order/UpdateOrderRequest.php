<?php

namespace App\Http\Requests\Order;

use App\Concerns\OrderValidationRules;
use App\Enums\OrderStatus;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateOrderRequest extends FormRequest
{
    use OrderValidationRules;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('order'));
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'price' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'status' => ['required', Rule::enum(OrderStatus::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
            ...$this->orderSourceRules($this->route('order')->client, $this->route('order')),
            ...$this->orderExtrasRules($this->route('order')->type(), $this->route('order')->plan_snapshot['features'] ?? []),
        ];
    }

    /**
     * Unchecked extras are not sent, so an order without extras must still get the field to clear them.
     */
    protected function prepareForValidation(): void
    {
        $this->merge(['extras' => $this->input('extras', [])]);
    }

    /**
     * Get the "after" validation callables for the request.
     *
     * @return list<Closure(Validator): void>
     */
    public function after(): array
    {
        return [$this->keepsPaidPartner($this->route('order'))];
    }
}
