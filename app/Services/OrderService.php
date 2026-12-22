<?php

namespace App\Services;

use App\Enums\CommissionType;
use App\Enums\InvitationKind;
use App\Enums\OrderSource;
use App\Enums\OrderStatus;
use App\Enums\PlanFeature;
use App\Enums\PlanType;
use App\Models\Client;
use App\Models\Order;
use App\Models\Partner;
use App\Models\Plan;
use Illuminate\Support\Facades\DB;

class OrderService
{
    public function __construct(private readonly InvitationService $invitations) {}

    /**
     * Sell a plan to a client. The order keeps a copy of the plan's type, limits and features, so later changes to the
     * plan do not affect it, and the extras sold on top of it. A video invitation's order and a gallery sold on its own
     * get their invitation right away, for the event the form names.
     *
     * @param  array{plan_id: int|string, price: string|float, extras?: array<string, string|float>|null, status?: string|null, notes?: string|null, source?: string|null, referral_code?: string|null, partner_id?: int|string|null, event_kind?: string|null, event_title?: string|null, event_date?: string|null, event_time?: string|null}  $data
     */
    public function create(Client $client, array $data): Order
    {
        $plan = Plan::findOrFail($data['plan_id']);
        $event = array_intersect_key($data, array_flip(['event_kind', 'event_title', 'event_date', 'event_time']));
        $data = array_diff_key($data, $event);

        return DB::transaction(function () use ($client, $plan, $data, $event): Order {
            $order = $client->orders()->create([
                ...$this->withExtras($this->withPartner($this->withReferrer($data))),
                'plan_snapshot' => $plan->snapshot(),
                'status' => $data['status'] ?? OrderStatus::Quoted,
            ]);

            if ($plan->type === PlanType::VideoInvitation) {
                $this->invitations->createForVideoOrder(
                    $order,
                    InvitationKind::from($event['event_kind']),
                    $event['event_date'] ?? null,
                    $event['event_time'] ?? null,
                );
            }

            if ($plan->type === PlanType::LiveGallery) {
                $this->invitations->createForGalleryOrder(
                    $order,
                    InvitationKind::from($event['event_kind']),
                    $event['event_title'],
                    $event['event_date'],
                );
            }

            return $order;
        });
    }

    /**
     * Update the price, extras, status, notes or source of an order. Its plan and snapshot never change.
     *
     * @param  array{price: string|float, extras?: array<string, string|float>|null, status: string, notes?: string|null, source?: string|null, referral_code?: string|null, partner_id?: int|string|null}  $data
     */
    public function update(Order $order, array $data): Order
    {
        $order->update($this->withExtras($this->withPartner($this->withReferrer($data), $order)));

        return $order;
    }

    /**
     * Turn the extras the form sends as {feature: price} into the list the order keeps, in the order of PlanFeature, or
     * null without any.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function withExtras(array $data): array
    {
        if (! array_key_exists('extras', $data)) {
            return $data;
        }

        $extras = collect(PlanFeature::extras())
            ->filter(fn (PlanFeature $feature) => isset($data['extras'][$feature->value]))
            ->map(fn (PlanFeature $feature) => [
                'feature' => $feature->value,
                'price' => number_format((float) $data['extras'][$feature->value], 2, '.', ''),
            ])
            ->values()
            ->all();

        return [...$data, 'extras' => $extras === [] ? null : $extras];
    }

    /**
     * The extras the order form offers, each with the price it suggests and the feature the plan must include for it.
     * An extra without a price is not offered.
     *
     * @return list<array{feature: string, price: string, requires: string|null}>
     */
    public function extraOptions(): array
    {
        $options = [];

        foreach (PlanFeature::extras() as $feature) {
            $price = $this->extraPrice($feature);

            if ($price !== null) {
                $options[] = ['feature' => $feature->value, 'price' => $price, 'requires' => $feature->requiredFeature()?->value];
            }
        }

        return $options;
    }

    /**
     * The price suggested for an extra. The live gallery costs the same as on its own, so it takes the price of the
     * first gallery plan offered, and is not offered as an extra without one; the others come from
     * convite.extra_prices.
     */
    private function extraPrice(PlanFeature $feature): ?string
    {
        $price = $feature === PlanFeature::LiveGallery
            ? Plan::query()->offered()->where('type', PlanType::LiveGallery)->value('price')
            : config("convite.extra_prices.{$feature->value}");

        return $price === null ? null : number_format((float) $price, 2, '.', '');
    }

    /**
     * Swap the referral code typed in the form for the client it belongs to. Only referrals keep a referrer.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function withReferrer(array $data): array
    {
        $code = $data['referral_code'] ?? null;
        unset($data['referral_code']);

        if (! array_key_exists('source', $data)) {
            return $data;
        }

        $isReferral = $data['source'] === OrderSource::Referral->value;

        return [
            ...$data,
            'referrer_client_id' => $isReferral ? Client::findByReferralCode($code)?->id : null,
        ];
    }

    /**
     * Only orders from a partner keep one. Assigning a partner, or another one, copies their current commission type
     * and percent to the order; keeping the same partner keeps the ones and the payment it already had. Only resold
     * orders keep the price the partner charged their client.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function withPartner(array $data, ?Order $order = null): array
    {
        if (! array_key_exists('source', $data)) {
            unset($data['partner_id'], $data['partner_price']);

            return $data;
        }

        $partnerId = $data['source'] === OrderSource::Partner->value && filled($data['partner_id'] ?? null)
            ? (int) $data['partner_id']
            : null;

        if ($partnerId !== null && $partnerId === $order?->partner_id) {
            return $this->withPartnerPrice([...$data, 'partner_id' => $partnerId], $order->commission_type);
        }

        $partner = $partnerId === null ? null : Partner::findOrFail($partnerId);

        return $this->withPartnerPrice([
            ...$data,
            'partner_id' => $partnerId,
            'commission_type' => $partner?->commission_type,
            'commission_percent' => $partner?->isReseller() ? null : $partner?->commission_percent,
            'commission_paid_at' => null,
        ], $partner?->commission_type);
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function withPartnerPrice(array $data, ?CommissionType $commissionType): array
    {
        $isResale = $commissionType === CommissionType::Resale && filled($data['partner_price'] ?? null);

        return [...$data, 'partner_price' => $isResale ? $data['partner_price'] : null];
    }

    /**
     * Delete an order without payments, e.g. one registered by mistake. An order with payments is kept for the
     * sales history, so this returns false for it.
     */
    public function delete(Order $order): bool
    {
        if ($order->payments()->exists()) {
            return false;
        }

        app(OrderFileService::class)->deleteAll($order);

        return (bool) $order->delete();
    }

    /**
     * Load what the order page shows: the client, who referred them or the partner who brought them, the payments, the
     * invitations and the delivered files.
     */
    public function loadDetails(Order $order): Order
    {
        return $order
            ->load(['client', 'referrer', 'partner', 'invitations.order', 'files' => fn ($query) => $query->latest('id'), 'payments' => fn ($query) => $query->latest('paid_at')->latest('id')])
            ->loadSum('payments', 'amount');
    }
}
