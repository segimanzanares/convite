<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Seating\UpdateSeatingRequest;
use App\Http\Resources\InvitationResource;
use App\Models\Invitation;
use App\Services\SeatingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The seating chart in the panel: a plan of the venue to lay out its tables and seat the guests at them. The page
 * saves the whole chart as it changes, without a visit (see SeatingService).
 */
class SeatingController extends Controller
{
    public function __construct(private readonly SeatingService $seating) {}

    public function index(Invitation $invitation): Response
    {
        Gate::authorize('manageSeating', $invitation);

        return Inertia::render('seating/index', [
            'invitation' => InvitationResource::make($invitation->loadMissing('order')),
            'seating' => $this->seating->chart($invitation),
        ]);
    }

    /**
     * Save the whole chart and answer with it as saved, plus the id each new table got.
     */
    public function update(UpdateSeatingRequest $request, Invitation $invitation): JsonResponse
    {
        return response()->json($this->seating->save($invitation, $request->validated()));
    }
}
