<?php

namespace App\Http\Resources;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * An order as the partner who brought it sees it on their dashboard: what was sold and what they earn on it, with
 * only the client's name. Expects the client and the payments sum loaded.
 *
 * @mixin Order
 */
class PartnerSaleResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'client_name' => $this->client->name,
            'plan_name' => $this->plan_snapshot['name'],
            'type' => $this->type(),
            'status' => $this->status,
            'price' => $this->price,
            'balance' => $this->balance(),
            'commission_type' => $this->commission_type,
            'commission_amount' => $this->commissionAmount(),
            'commission_status' => $this->commissionStatus(),
            'partner_price' => $this->partner_price,
            'partner_margin' => $this->partnerMargin(),
            'created_at' => $this->created_at,
        ];
    }
}
