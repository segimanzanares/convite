<?php

namespace App\Http\Controllers\Admin\Concerns;

use App\Http\Resources\OrderResource;
use App\Http\Resources\PartnerResource;
use App\Http\Resources\UserResource;
use App\Models\Partner;
use App\Services\PartnerService;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The partner page shows their link, the orders they brought and their panel users. The form to give access opens in
 * a modal whose state comes from the URL, so several controllers render it.
 */
trait RendersPartnerPage
{
    /**
     * @param  'access'|null  $modal
     */
    protected function renderPartnerPage(Partner $partner, ?string $modal = null): Response
    {
        app(PartnerService::class)->loadDetails($partner);
        $partner->load(['users' => fn ($query) => $query->orderBy('name')]);

        return Inertia::render('partners/show', [
            'partner' => PartnerResource::make($partner),
            'orders' => OrderResource::collection($partner->orders),
            'users' => UserResource::collection($partner->users),
            'landingUrl' => $partner->landingUrl(),
            'modal' => $modal,
        ]);
    }
}
