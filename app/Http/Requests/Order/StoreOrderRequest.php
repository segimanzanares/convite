<?php

namespace App\Http\Requests\Order;

use App\Concerns\OrderValidationRules;
use App\Enums\InvitationKind;
use App\Enums\OrderStatus;
use App\Enums\PlanType;
use App\Models\Order;
use App\Models\Plan;
use App\Services\InvitationService;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOrderRequest extends FormRequest
{
    use OrderValidationRules;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('create', Order::class);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'plan_id' => ['required', 'integer', Rule::exists(Plan::class, 'id')->where('is_active', true)],
            'price' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'status' => ['nullable', Rule::enum(OrderStatus::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
            ...$this->orderSourceRules($this->route('client')),
            ...$this->orderExtrasRules($this->plan()?->type, $this->plan()?->snapshot()['features'] ?? []),
            // A video invitation's order and a gallery sold on its own create their invitation, for this event
            'event_kind' => [
                Rule::requiredIf(fn () => $this->createsInvitation()),
                'nullable',
                Rule::in(array_map(fn (InvitationKind $kind) => $kind->value, app(InvitationService::class)->eventKinds())),
            ],
            // The gallery pages show the title, and the date sets when photos may be shared
            'event_title' => [Rule::requiredIf(fn () => $this->sellsGallery()), 'nullable', 'string', 'max:255'],
            'event_date' => [Rule::requiredIf(fn () => $this->sellsGallery()), 'nullable', 'date_format:Y-m-d'],
            'event_time' => ['nullable', 'date_format:H:i'],
        ];
    }

    private function createsInvitation(): bool
    {
        return in_array($this->plan()?->type, [PlanType::VideoInvitation, PlanType::LiveGallery], true);
    }

    private function sellsGallery(): bool
    {
        return $this->plan()?->type === PlanType::LiveGallery;
    }

    private function plan(): ?Plan
    {
        return once(fn () => is_numeric($this->input('plan_id')) ? Plan::find($this->input('plan_id')) : null);
    }
}
