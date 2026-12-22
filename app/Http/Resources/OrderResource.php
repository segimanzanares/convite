<?php

namespace App\Http\Resources;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Order
 */
class OrderResource extends JsonResource
{
    /**
     * Transform the resource into an array. The paid amount and balance are only sent when the payments sum was
     * loaded, so listings do not query the payments of each order.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $hasPaymentsSum = array_key_exists('payments_sum_amount', $this->resource->getAttributes());

        return [
            'id' => $this->id,
            'client_id' => $this->client_id,
            'plan_id' => $this->plan_id,
            'price' => $this->price,
            'plan' => $this->plan_snapshot,
            'extras' => $this->extras ?? [],
            'type' => $this->type(),
            'files' => OrderFileResource::collection($this->whenLoaded('files')),
            'grants_panel_access' => $this->grantsPanelAccess(),
            'status' => $this->status,
            'notes' => $this->notes,
            'source' => $this->source,
            'referrer' => $this->whenLoaded('referrer', fn () => $this->referrer?->only(['id', 'name', 'referral_code'])),
            'partner_id' => $this->partner_id,
            'partner' => $this->whenLoaded('partner', fn () => $this->partner?->only(['id', 'name', 'code'])),
            'commission_type' => $this->commission_type,
            'commission_percent' => $this->commission_percent,
            'commission_amount' => $this->commissionAmount(),
            'commission_status' => $this->when($hasPaymentsSum, fn () => $this->commissionStatus()),
            'commission_paid_at' => $this->commission_paid_at,
            'partner_price' => $this->partner_price,
            'partner_margin' => $this->partnerMargin(),
            'amount_paid' => $this->when($hasPaymentsSum, fn () => $this->amountPaid()),
            'balance' => $this->when($hasPaymentsSum, fn () => $this->balance()),
            'client' => ClientResource::make($this->whenLoaded('client')),
            'payments' => PaymentResource::collection($this->whenLoaded('payments')),
            'invitations' => InvitationResource::collection($this->whenLoaded('invitations')),
            'created_at' => $this->created_at,
        ];
    }
}
