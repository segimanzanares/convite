<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Partner\UpdatePartnerLogoRequest;
use App\Models\Partner;
use App\Services\PartnerLogoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

/**
 * The logo of a reseller's site, which shows their name without one. Only resellers have a site to show it on.
 */
class PartnerLogoController extends Controller
{
    public function __construct(private readonly PartnerLogoService $logos) {}

    /**
     * Upload the partner's logo, replacing the one they had.
     */
    public function store(UpdatePartnerLogoRequest $request, Partner $partner): RedirectResponse
    {
        abort_unless($partner->isReseller(), 404);

        $this->logos->store($partner, $request->file('logo'));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Logo updated.')]);

        return to_route('admin.partners.show', $partner);
    }

    /**
     * Remove the partner's logo.
     */
    public function destroy(Partner $partner): RedirectResponse
    {
        Gate::authorize('update', $partner);

        $this->logos->delete($partner);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Logo removed. Their site shows their name.')]);

        return to_route('admin.partners.show', $partner);
    }
}
