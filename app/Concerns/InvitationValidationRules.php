<?php

namespace App\Concerns;

use App\Enums\InvitationStatus;
use App\Enums\PlanFeature;
use App\Enums\PlanType;
use App\Models\Invitation;
use App\Models\Order;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait InvitationValidationRules
{
    /**
     * Get the validation rules used to validate invitations. A published invitation needs its date, time and
     * content, so the admin creates it as a draft, captures its content and then publishes it. An exclusive template
     * needs an order whose plan includes a custom design; an invitation without an order (a demo) may use one. A
     * gallery sold on its own only needs its date, which sets when photos may be shared.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function invitationRules(?Invitation $invitation = null): array
    {
        $orderId = $this->has('order_id') ? $this->input('order_id') : $invitation?->order_id;
        $galleryOnly = is_numeric($orderId) && Order::find($orderId)?->type() === PlanType::LiveGallery;

        return [
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique(Invitation::class)->ignore($invitation?->id)],
            'template' => [
                'required',
                'string',
                Rule::in(array_keys(Invitation::assignableTemplates($invitation))),
                function (string $attribute, mixed $value, Closure $fail) use ($invitation): void {
                    $orderId = $this->has('order_id') ? $this->input('order_id') : $invitation?->order_id;
                    $isExclusive = is_string($value) && (Invitation::templates()[$value]['exclusive'] ?? false);

                    if (! $isExclusive || ! is_numeric($orderId)) {
                        return;
                    }

                    if (Order::find($orderId)?->hasFeature(PlanFeature::CustomDesign) === false) {
                        $fail(__('The plan of the order does not include a custom design.'));
                    }
                },
            ],
            'order_id' => ['nullable', 'integer', Rule::exists(Order::class, 'id'), function (string $attribute, mixed $value, Closure $fail): void {
                // Tribute videos and printables are delivered as files, without an invitation
                if (Order::find($value)?->type()->hasInvitation() === false) {
                    $fail(__('The order did not sell an invitation.'));
                }
            }],
            'event_date' => ['nullable', 'required_if:status,'.InvitationStatus::Published->value, 'date_format:Y-m-d'],
            'event_time' => ['nullable', Rule::requiredIf(fn () => ! $galleryOnly && $this->input('status') === InvitationStatus::Published->value), 'date_format:H:i'],
            'rsvp_deadline' => ['nullable', 'date_format:Y-m-d', 'before_or_equal:event_date'],
            'status' => [
                'required',
                Rule::enum(InvitationStatus::class),
                function (string $attribute, mixed $value, Closure $fail) use ($invitation, $galleryOnly): void {
                    if ($value !== InvitationStatus::Published->value || $galleryOnly) {
                        return;
                    }

                    // The content is checked against the template being saved, which decides its kind
                    $candidate = ($invitation ?? new Invitation)->replicate()->fill(['template' => $this->input('template')]);

                    if (! $candidate->hasContent()) {
                        $fail(__('Capture the content of the invitation before publishing it.'));
                    }
                },
            ],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:500'],
        ];
    }
}
