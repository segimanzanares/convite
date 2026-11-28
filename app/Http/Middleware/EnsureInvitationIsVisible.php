<?php

namespace App\Http\Middleware;

use App\Enums\InvitationStatus;
use App\Models\Invitation;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Hides the route's invitation from the public until it is published. A draft responds 404 and an archived
 * invitation 410 (its guests had the link, so they get a page saying it is no longer available). Panel users who may
 * view the invitation still open it, as a preview. An invitation whose plan does not include the web invitation (one
 * sold with only a video) has no public pages at all, for panel users too, and one sold with only the live gallery
 * only has the gallery's, whose routes pass "gallery".
 *
 * Usage: ->middleware('invitation.visible') or ->middleware('invitation.visible:gallery')
 */
class EnsureInvitationIsVisible
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     * @param  'gallery'|null  $pages  Which pages the route serves: the gallery's are also served without a web invitation
     */
    public function handle(Request $request, Closure $next, ?string $pages = null): Response
    {
        $invitation = $request->route('invitation');

        abort_unless($invitation instanceof Invitation && $this->servesPages($invitation, $pages), 404);

        if ($invitation->isPublished() || $request->user()?->can('view', $invitation)) {
            return $next($request);
        }

        abort($invitation->status === InvitationStatus::Archived ? 410 : 404);
    }

    private function servesPages(Invitation $invitation, ?string $pages): bool
    {
        return $invitation->offersWebInvitation() || ($pages === 'gallery' && $invitation->isGalleryOnly());
    }
}
