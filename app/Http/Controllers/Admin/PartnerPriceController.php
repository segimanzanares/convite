<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Partner\UpdatePartnerPricesRequest;
use App\Models\Partner;
use App\Services\PartnerPriceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The prices a reselling partner sells Convite's plans and extras at. The partner sets them from their panel, and the
 * admin may too from the partner's page.
 */
class PartnerPriceController extends Controller
{
    public function __construct(private readonly PartnerPriceService $prices) {}

    public function edit(Request $request, Partner $partner): Response
    {
        Gate::authorize('managePrices', $partner);
        abort_unless($partner->isReseller(), 404);

        return Inertia::render('partner-prices/edit', [
            'partner' => $partner->only(['id', 'name']),
            'catalog' => $this->prices->catalog($partner),
            // The partner's own user, rather than an admin from the partner's page
            'isOwnPartner' => $request->user()->partnerId() === $partner->id,
        ]);
    }

    public function update(UpdatePartnerPricesRequest $request, Partner $partner): RedirectResponse
    {
        abort_unless($partner->isReseller(), 404);

        $this->prices->update($partner, $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Prices saved.')]);

        return to_route('admin.partners.prices.edit', $partner);
    }
}
