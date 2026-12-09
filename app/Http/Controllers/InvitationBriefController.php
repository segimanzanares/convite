<?php

namespace App\Http\Controllers;

use App\Http\Requests\Brief\StoreBriefPhotoRequest;
use App\Http\Requests\Brief\StoreBriefRequest;
use App\Models\Invitation;
use App\Services\InvitationBriefService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The form where a client sends the information of their invitation, opened from the private link the admin sends
 * them (see InvitationBriefService). They may open it again to correct what they sent.
 */
class InvitationBriefController extends Controller
{
    public function __construct(private readonly InvitationBriefService $brief) {}

    public function show(Invitation $invitation): Response
    {
        $this->ensureOpen($invitation);

        return Inertia::render('brief/form', $this->brief->formProps($invitation));
    }

    public function store(StoreBriefRequest $request, Invitation $invitation): RedirectResponse
    {
        $this->ensureOpen($invitation);

        $this->brief->submit($invitation, $request->validated());

        return to_route('brief.show', $invitation->brief_token);
    }

    public function storePhoto(StoreBriefPhotoRequest $request, Invitation $invitation): JsonResponse
    {
        $this->ensureOpen($invitation);

        $path = $this->brief->storePhoto($invitation, $request->file('photo'));

        return response()->json(['path' => $path, 'url' => Invitation::mediaUrl($path)], 201);
    }

    private function ensureOpen(Invitation $invitation): void
    {
        abort_unless($this->brief->acceptsBrief($invitation), 404);
    }
}
