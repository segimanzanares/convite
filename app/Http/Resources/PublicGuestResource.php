<?php

namespace App\Http\Resources;

use App\Models\Guest;
use App\Services\SeatingService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The guest a personalized link belongs to, as the public invitation page sees them: no contact data. Close to the
 * event it also names their table on the seating chart (see SeatingService::guestTables).
 *
 * @mixin Guest
 */
class PublicGuestResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'name' => $this->name,
            'seats' => $this->seats,
            'token' => $this->token,
            'tables' => app(SeatingService::class)->guestTables($this->resource),
            'rsvp' => $this->whenLoaded('rsvp', fn () => $this->rsvp ? [
                'attending' => $this->rsvp->attending,
                'seats_confirmed' => $this->rsvp->seats_confirmed,
                'message' => $this->rsvp->message,
            ] : null),
        ];
    }
}
