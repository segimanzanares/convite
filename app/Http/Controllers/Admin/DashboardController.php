<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\InvitationResource;
use App\Http\Resources\OrderResource;
use App\Http\Resources\PartnerSaleResource;
use App\Http\Resources\RsvpResource;
use App\Models\Invitation;
use App\Models\Order;
use App\Models\Partner;
use App\Services\DashboardService;
use App\Services\InvitationService;
use App\Services\PartnerService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly DashboardService $dashboard,
        private readonly InvitationService $invitations,
        private readonly PartnerService $partners,
    ) {}

    /**
     * Display the panel's home page: the business metrics for admins, the sales they brought for partner users, the
     * progress of their invitations for client users.
     */
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        return match (true) {
            $user->isAdmin() => $this->admin(),
            $user->partner !== null => $this->partner($user->partner),
            default => $this->client($request),
        };
    }

    /**
     * What the partner's orders add up to and each sale, without the quotes, which are not sales yet.
     */
    private function partner(Partner $partner): Response
    {
        $this->partners->loadDetails($partner);

        return Inertia::render('dashboard/partner', [
            'partner' => [
                ...$partner->only(['name', 'code', 'commission_type', 'commission_percent', 'discount_percent']),
                'link' => $partner->link(),
                'has_site' => $partner->hasSite(),
            ],
            'summary' => $this->partners->summarize($partner),
            'sales' => PartnerSaleResource::collection(
                $partner->orders->reject(fn (Order $order) => $order->status === OrderStatus::Quoted)->values(),
            ),
        ]);
    }

    private function admin(): Response
    {
        $revenue = $this->dashboard->monthlyRevenue();
        $currentMonth = end($revenue);
        $ordersWithBalance = $this->dashboard->ordersWithBalanceDue();
        $upcomingEvents = $this->dashboard->upcomingEvents();

        return Inertia::render('dashboard/admin', [
            'totals' => [
                'sales_this_month' => $currentMonth['sales'],
                'collected_this_month' => $currentMonth['collected'],
                'balance_due' => $this->dashboard->totalBalance($ordersWithBalance),
                'upcoming_events' => $upcomingEvents->count(),
            ],
            'revenue' => $revenue,
            'salesBySource' => $this->dashboard->salesBySource(),
            'upcomingEvents' => InvitationResource::collection($upcomingEvents),
            'upcomingEventDays' => DashboardService::UPCOMING_EVENT_DAYS,
            'ordersWithBalance' => OrderResource::collection($ordersWithBalance),
            'commissionsOwed' => $this->dashboard->commissionsOwed(),
        ]);
    }

    private function client(Request $request): Response
    {
        $client = $request->user()->client;
        abort_if($client === null, 403);

        return Inertia::render('dashboard/client', [
            'invitations' => $this->invitations->ownedBy($client)->map(fn (Invitation $invitation) => [
                'invitation' => InvitationResource::make($invitation),
                ...$this->dashboard->invitationProgress($invitation),
            ]),
            'recentAnswers' => RsvpResource::collection($this->dashboard->recentAnswers($client)),
            'answersByDay' => $this->dashboard->answersByDay($client),
        ]);
    }
}
