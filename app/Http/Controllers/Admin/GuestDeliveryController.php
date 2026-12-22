<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Guest;
use App\Models\Invitation;
use App\Services\GuestDeliveryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

/**
 * Sending guests their invitation. WhatsApp messages are sent from the panel user's own WhatsApp (the panel opens a
 * wa.me link), so the server only records that they were sent; emails are sent right away.
 */
class GuestDeliveryController extends Controller
{
    public function __construct(private readonly GuestDeliveryService $delivery) {}

    /**
     * Record that the guest was sent their invitation through WhatsApp.
     */
    public function markSent(Invitation $invitation, Guest $guest): RedirectResponse
    {
        Gate::authorize('manageGuests', $invitation);

        $this->delivery->ensureSendable($invitation);
        $this->delivery->markSent($guest);

        return to_route('admin.invitations.guests.index', $invitation);
    }

    /**
     * Email one guest their invitation, also when it was sent before.
     */
    public function email(Invitation $invitation, Guest $guest): RedirectResponse
    {
        Gate::authorize('manageGuests', $invitation);

        $this->delivery->email($guest);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The invitation was sent to :email.', ['email' => $guest->email])]);

        return to_route('admin.invitations.guests.index', $invitation);
    }

    /**
     * Email every guest with an email address who was not sent their invitation yet.
     */
    public function emailPending(Invitation $invitation): RedirectResponse
    {
        Gate::authorize('manageGuests', $invitation);

        ['sent' => $sent, 'failed' => $failed] = $this->delivery->emailPending($invitation);

        Inertia::flash('toast', match (true) {
            $failed > 0 => ['type' => 'warning', 'message' => ltrim(
                ($sent > 0 ? trans_choice('{1} The invitation was sent to :count guest.|[2,*] The invitation was sent to :count guests.', $sent) : '')
                .' '.trans_choice('{1} It could not be sent to :count guest; send again later to retry.|[2,*] It could not be sent to :count guests; send again later to retry them.', $failed),
            )],
            $sent === 0 => ['type' => 'info', 'message' => __('Every guest with an email address was already sent the invitation.')],
            default => ['type' => 'success', 'message' => trans_choice('{1} The invitation was sent to :count guest.|[2,*] The invitation was sent to :count guests.', $sent)],
        });

        return to_route('admin.invitations.guests.index', $invitation);
    }
}
