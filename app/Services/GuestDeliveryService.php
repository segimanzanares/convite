<?php

namespace App\Services;

use App\Jobs\SendGuestInvitation;
use App\Models\Guest;
use App\Models\Invitation;
use Illuminate\Validation\ValidationException;
use Throwable;

/**
 * Sending guests their personalized link, by WhatsApp (a wa.me link the panel opens) or by queued email.
 */
class GuestDeliveryService
{
    /** Phone numbers with this many digits are local and get the default country code. */
    private const int LOCAL_PHONE_DIGITS = 10;

    /**
     * The message a guest gets with their link.
     */
    public function message(Guest $guest): string
    {
        return __("Hello :name! We are happy to share your invitation to :title. Open it to see the details and confirm your attendance:\n:url", [
            'name' => $guest->name,
            'title' => $guest->invitation->title,
            'url' => $guest->url(),
        ]);
    }

    /**
     * A wa.me link that opens WhatsApp with the message ready to send: to the guest's phone, or to a contact the
     * sender picks when the guest has none.
     */
    public function whatsappUrl(Guest $guest): string
    {
        $phone = $this->whatsappPhone($guest->phone);

        return 'https://wa.me/'.($phone ?? '').'?text='.rawurlencode($this->message($guest));
    }

    /**
     * Guests may only be sent a published invitation: the link of a draft or an archived one does not open for them.
     *
     * @throws ValidationException when the invitation is not published.
     */
    public function ensureSendable(Invitation $invitation): void
    {
        if (! $invitation->isPublished()) {
            throw ValidationException::withMessages([
                'invitation' => __('The invitation must be published before it is sent to the guests.'),
            ]);
        }
    }

    /**
     * Record that the guest was sent their invitation, keeping the latest time when it is sent again.
     */
    public function markSent(Guest $guest): void
    {
        $guest->forceFill(['sent_at' => now()])->save();
    }

    /**
     * Email one guest their invitation right away (the server runs no queue worker yet).
     *
     * @throws ValidationException when the invitation is not published, the guest has no email address or the email
     *                             could not be sent (reported).
     */
    public function email(Guest $guest): void
    {
        $this->ensureSendable($guest->invitation);

        if (blank($guest->email)) {
            throw ValidationException::withMessages([
                'email' => __(':name has no email address.', ['name' => $guest->name]),
            ]);
        }

        if (! $this->send($guest)) {
            throw ValidationException::withMessages([
                'email' => __('The invitation could not be sent to :email. Try again later.', ['email' => $guest->email]),
            ]);
        }
    }

    /**
     * Email right away every guest with an email address who was not sent their invitation yet. An email that cannot
     * be sent is reported and its guest stays pending, so the next bulk send retries them.
     *
     * @return array{sent: int, failed: int}
     *
     * @throws ValidationException when the invitation is not published.
     */
    public function emailPending(Invitation $invitation): array
    {
        $this->ensureSendable($invitation);

        $guests = $invitation->guests()->whereNull('sent_at')->whereNotNull('email')->where('email', '!=', '')->get();

        $sent = $guests->filter(fn (Guest $guest) => $this->send($guest))->count();

        return ['sent' => $sent, 'failed' => $guests->count() - $sent];
    }

    /**
     * Email the guest their invitation, reporting a failure instead of throwing it.
     */
    private function send(Guest $guest): bool
    {
        try {
            SendGuestInvitation::dispatchSync($guest);

            return true;
        } catch (Throwable $exception) {
            report($exception);

            return false;
        }
    }

    /**
     * The phone number in the international format wa.me expects (digits only), or null without one. Ten-digit
     * numbers are taken as local and get the default country code.
     */
    public function whatsappPhone(?string $phone): ?string
    {
        $digits = preg_replace('/\D+/', '', (string) $phone);

        if ($digits === '') {
            return null;
        }

        return strlen($digits) === self::LOCAL_PHONE_DIGITS
            ? config('convite.default_phone_country_code').$digits
            : $digits;
    }
}
