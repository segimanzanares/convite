<?php

namespace App\Services;

use App\Enums\CommissionStatus;
use App\Enums\CommissionType;
use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\Order;
use App\Models\Partner;
use App\Models\User;
use App\Notifications\PartnerAccessGranted;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

/**
 * The partners ("aliados") who bring clients for a commission. A visitor who opens their link (/a/CODE, which lands on
 * ?aliado=CODE) is offered the partner's discount, and the code goes in their WhatsApp messages so the admin can
 * assign the partner on the order. The commission is owed once the order is paid in full.
 */
class PartnerService
{
    /** Remembers the code of the visitor's last partner link, so it still applies when they come back later. */
    public const string COOKIE = 'convite_partner';

    public function __construct(
        private readonly ReferralService $referrals,
        private readonly SiteService $sites,
    ) {}

    /**
     * List partners ordered by name, optionally filtered by name, code, email or phone, with what their orders
     * add up to (see summarize()).
     */
    public function paginate(?string $search = null, int $perPage = 15): LengthAwarePaginator
    {
        return Partner::query()
            ->with(['orders' => fn ($query) => $query->withSum('payments', 'amount')])
            ->withCount('orders')
            ->when($search, function ($query, string $search): void {
                $query->where(function ($query) use ($search): void {
                    $query->whereLike('name', "%{$search}%")
                        ->orWhereLike('code', "%{$search}%")
                        ->orWhereLike('email', "%{$search}%")
                        ->orWhereLike('phone', "%{$search}%");
                });
            })
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * The partners the order forms offer: the active ones, plus the order's own partner if it was deactivated. A
     * reseller comes with their prices, so the form suggests what they charged their client.
     *
     * @return list<array{id: int, name: string, code: string, commission_type: CommissionType, is_active: bool, prices: array{plans: array<int, string>, extras: array<string, string>}|null}>
     */
    public function options(?Order $order = null): array
    {
        $prices = app(PartnerPriceService::class);

        return Partner::query()
            ->where('is_active', true)
            ->when($order?->partner_id, fn ($query, int $partnerId) => $query->orWhere('id', $partnerId))
            ->with('prices')
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'commission_type', 'is_active'])
            ->map(fn (Partner $partner): array => [
                ...$partner->only(['id', 'name', 'code', 'commission_type', 'is_active']),
                'prices' => $partner->isReseller() ? $prices->pricesOf($partner) : null,
            ])
            ->all();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Partner
    {
        return Partner::create($this->withCommissionType($data));
    }

    /**
     * Update a partner. Orders already assigned keep the commission percent they were assigned with.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Partner $partner, array $data): Partner
    {
        $partner->update($this->withCommissionType($data));

        return $partner;
    }

    /**
     * A reseller earns no commission percent and offers no discount: they set their own prices.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function withCommissionType(array $data): array
    {
        if (($data['commission_type'] ?? null) !== CommissionType::Resale->value) {
            return $data;
        }

        return [...$data, 'commission_percent' => null, 'discount_percent' => 0];
    }

    /**
     * Delete a partner without orders. A partner with orders is kept for the sales and commissions history (they can
     * be deactivated instead), so this returns false for it.
     */
    public function delete(Partner $partner): bool
    {
        if ($partner->orders()->exists()) {
            return false;
        }

        return (bool) $partner->delete();
    }

    /**
     * Create a panel user for the partner and email them a link to choose their password. Accounts created by an
     * admin are trusted, so their email is marked as verified.
     *
     * @param  array{name: string, email: string}  $data
     */
    public function grantAccess(Partner $partner, array $data): User
    {
        $user = DB::transaction(function () use ($partner, $data): User {
            $user = new User([...$data, 'password' => Str::password(32), 'role' => UserRole::Partner]);
            $user->authenticatable()->associate($partner);
            $user->email_verified_at = now();
            $user->save();

            return $user;
        });

        $user->notify(new PartnerAccessGranted(Password::broker()->createToken($user)));

        return $user;
    }

    /**
     * Email a partner user the welcome again, with a new link to choose their password. The token comes from the
     * password broker, so resending is throttled like a "Forgot password?" request. Returns the broker's status.
     */
    public function sendPasswordReset(User $user): string
    {
        return Password::broker()->sendResetLink(
            ['email' => $user->email],
            fn (User $user, string $token) => $user->notify(new PartnerAccessGranted($token)),
        );
    }

    /**
     * Load what the partner page shows: their orders, newest first, with the client and the payments sum.
     */
    public function loadDetails(Partner $partner): Partner
    {
        return $partner->load(['orders' => fn ($query) => $query->with('client')->withSum('payments', 'amount')->latest('id')]);
    }

    /**
     * What the partner's orders add up to. Quotes are not sales yet, so they are left out. Resold orders earn no
     * commission: what their clients paid the partner and the partner's margin add up instead, and the balance is what
     * the partner still owes Convite. Expects the orders loaded with their payments sum.
     *
     * @return array{sales_count: int, sales_total: string, commission_pending: string, commission_earned: string, commission_paid: string, resale_total: string, margin_total: string, balance_due: string}
     */
    public function summarize(Partner $partner): array
    {
        $sales = $partner->orders->reject(fn (Order $order) => $order->status === OrderStatus::Quoted);
        $commissionsIn = fn (CommissionStatus $status): string => $this->money(
            $sales->filter(fn (Order $order) => $order->commissionStatus() === $status)->sum(fn (Order $order) => (float) $order->commissionAmount()),
        );

        return [
            'sales_count' => $sales->count(),
            'sales_total' => $this->money($sales->sum(fn (Order $order) => (float) $order->price)),
            'commission_pending' => $commissionsIn(CommissionStatus::Pending),
            'commission_earned' => $commissionsIn(CommissionStatus::Earned),
            'commission_paid' => $commissionsIn(CommissionStatus::Paid),
            'resale_total' => $this->money($sales->sum(fn (Order $order) => $order->isResale() ? (float) $order->partner_price : 0)),
            'margin_total' => $this->money($sales->sum(fn (Order $order) => (float) $order->partnerMargin())),
            'balance_due' => $this->money($sales->sum(fn (Order $order) => (float) $order->balance())),
        ];
    }

    /**
     * Record that the partner was paid their commission on an order. Only an earned commission (the order is paid in
     * full) can be paid, so this returns false otherwise.
     */
    public function payCommission(Order $order): bool
    {
        if ($order->commissionStatus() !== CommissionStatus::Earned) {
            return false;
        }

        return $order->update(['commission_paid_at' => now()]);
    }

    /**
     * Undo payCommission(), e.g. one marked by mistake.
     */
    public function undoCommissionPayment(Order $order): void
    {
        $order->update(['commission_paid_at' => null]);
    }

    /**
     * Record that the partner was paid every commission they earned and were not paid yet, returning how many.
     */
    public function payEarnedCommissions(Partner $partner): int
    {
        $earned = $partner->orders()
            ->whereNull('commission_paid_at')
            ->withSum('payments', 'amount')
            ->get()
            ->filter(fn (Order $order) => $order->commissionStatus() === CommissionStatus::Earned);

        Order::query()->whereKey($earned->modelKeys())->update(['commission_paid_at' => now()]);

        return $earned->count();
    }

    /**
     * The partner that applies to the visitor of the landing pages: the one in the link, or else the one remembered
     * from an earlier visit. Only the latest link counts: a partner's link forgets an earlier client referral, and a
     * client's referral link forgets an earlier partner. Unknown codes and inactive partners are ignored. The page
     * only gets the code and the discount, never who the partner is.
     *
     * @return array{code: string, discount_percent: int}|null
     */
    public function landingProps(Request $request): ?array
    {
        // A reseller's own site is theirs alone: their prices already are their offer, so there is no discount
        $site = $this->sites->current();

        if ($site !== null) {
            return ['code' => $site->code, 'discount_percent' => 0];
        }

        $partner = Partner::findActiveByCode($request->query(Partner::QUERY_KEY));

        if ($partner !== null) {
            Cookie::queue(self::COOKIE, $partner->code, config('convite.partner_cookie_days') * 24 * 60);
            Cookie::expire(ReferralService::COOKIE);
        } elseif ($this->referrals->isReferralLink($request)) {
            Cookie::expire(self::COOKIE);

            return null;
        } else {
            $partner = Partner::findActiveByCode($request->cookie(self::COOKIE));
        }

        return $partner === null ? null : [
            'code' => $partner->code,
            'discount_percent' => $partner->discount_percent,
        ];
    }

    private function money(float $amount): string
    {
        return number_format($amount, 2, '.', '');
    }
}
