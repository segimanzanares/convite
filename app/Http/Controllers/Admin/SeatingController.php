<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Seating\UpdateSeatingRequest;
use App\Http\Resources\InvitationResource;
use App\Models\Invitation;
use App\Services\SeatingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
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
     * The chart to print for the venue or the coordinator: the plan, then who sits at each table.
     */
    public function print(Request $request, Invitation $invitation): Response
    {
        return $this->printable($request, $invitation, 'print/seating-chart');
    }

    /**
     * The "Encuentra tu mesa" board for the entrance: every guest, alphabetically, with their table.
     */
    public function board(Request $request, Invitation $invitation): Response
    {
        return $this->printable($request, $invitation, 'print/seating-board');
    }

    /**
     * Save the whole chart and answer with it as saved, plus the id each new table got.
     */
    public function update(UpdateSeatingRequest $request, Invitation $invitation): JsonResponse
    {
        return response()->json($this->seating->save($invitation, $request->validated()));
    }

    /**
     * A printable page of the chart, counting seats as the chart did when it was printed: by the answers (the
     * default) or by the invitations.
     */
    private function printable(Request $request, Invitation $invitation, string $page): Response
    {
        Gate::authorize('manageSeating', $invitation);

        return Inertia::render($page, [
            'invitation' => InvitationResource::make($invitation->loadMissing('order')),
            'seating' => $this->seating->chart($invitation),
            'mode' => $request->query('mode') === 'invited' ? 'invited' : 'rsvp',
        ]);
    }
}
