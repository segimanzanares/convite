<?php

namespace App\Http\Middleware;

use App\Models\Invitation;
use App\Services\SiteService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Serves an invitation on its own site: a reseller's invitations on their site, Convite's on Convite's, and the demos
 * on every site. Opened on Convite's site, a reseller's invitation moves to theirs, so links shared before keep
 * working; panel users who may view it stay, since the panel is on Convite's site. Another site answers 404.
 */
class EnsureInvitationSite
{
    public function __construct(private readonly SiteService $sites) {}

    public function handle(Request $request, Closure $next): Response
    {
        $invitation = $request->route('invitation');

        if (! $invitation instanceof Invitation || $invitation->order_id === null) {
            return $next($request);
        }

        $owner = $this->sites->partnerOf($invitation);
        $current = $this->sites->current();

        if ($owner?->id === $current?->id) {
            return $next($request);
        }

        abort_if($current !== null, 404);

        if ($request->isMethod('GET') && ! $request->user()?->can('view', $invitation)) {
            return redirect()->away($this->sites->url($owner, $request->getRequestUri()), 301);
        }

        return $next($request);
    }
}
