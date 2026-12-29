<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\InvitationResource;
use App\Models\Invitation;
use App\Services\InvitationBriefService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The client's brief in the panel: the link to send them and what they wrote, to capture the content from it. Only
 * the admin, who captures the content, sees it.
 */
class InvitationBriefController extends Controller
{
    public function __construct(private readonly InvitationBriefService $brief) {}

    public function index(Invitation $invitation): Response
    {
        Gate::authorize('update', $invitation);
        abort_unless($this->brief->offersBrief($invitation), 404);

        return Inertia::render('invitations/brief', [
            'invitation' => InvitationResource::make($invitation->loadMissing('order')),
            'brief' => $this->brief->panelProps($invitation),
        ]);
    }

    /**
     * Make a new brief link. The previous one stops working; what the client sent stays.
     */
    public function regenerateLink(Invitation $invitation): RedirectResponse
    {
        Gate::authorize('update', $invitation);
        abort_unless($this->brief->offersBrief($invitation), 404);

        $hadLink = $invitation->brief_token !== null;

        $this->brief->regenerateToken($invitation);

        Inertia::flash('toast', ['type' => 'success', 'message' => $hadLink
            ? __('New link ready. The previous one no longer works.')
            : __('Link ready. Send it to the client.')]);

        return to_route('admin.invitations.brief.index', $invitation);
    }

    /**
     * Delete the photos the client sent. Their other answers stay.
     */
    public function destroyPhotos(Invitation $invitation): RedirectResponse
    {
        Gate::authorize('update', $invitation);
        abort_unless($this->brief->offersBrief($invitation), 404);

        $this->brief->deletePhotos($invitation);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Photos deleted.')]);

        return to_route('admin.invitations.brief.index', $invitation);
    }
}
