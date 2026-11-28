<?php

namespace App\Enums;

enum PlanFeature: string
{
    /** Guest list, personalized links, sending and passes generated from the database. */
    case GuestManagement = 'guest_management';

    /** RSVPs are stored in the database and shown to the client in the panel. */
    case OnlineRsvp = 'online_rsvp';

    /** Printable card served at /i/{slug}/tarjeta. */
    case PrintCard = 'print_card';

    /** Printable guest passes served at /i/{slug}/pases. */
    case GuestPasses = 'guest_passes';

    /** The invitation gets a design made for the client (an exclusive template) instead of one from the catalog. */
    case CustomDesign = 'custom_design';

    /** Guests are checked in at the door by scanning the QR code of their pass. Requires the guest list. */
    case CheckIn = 'check_in';

    /** Guests share their photos at the event by scanning a QR code, and a wall shows them as they arrive. */
    case LiveGallery = 'live_gallery';

    /** Guests leave congratulations and good wishes from the invitation, and the panel downloads them in a PDF. */
    case Wishes = 'wishes';

    /**
     * Whether a plan with this feature gives the client an account for the panel: the guest list and RSVPs, and the
     * live gallery and wishes book, which the client moderates and downloads there.
     */
    public function grantsPanelAccess(): bool
    {
        return in_array($this, [self::GuestManagement, self::OnlineRsvp, self::LiveGallery, self::Wishes], true);
    }

    /**
     * Whether the feature may be sold as an extra on top of a web invitation's plan that lacks it (Order::$extras).
     */
    public function isExtra(): bool
    {
        return in_array($this, [self::LiveGallery, self::Wishes, self::CheckIn], true);
    }

    /**
     * The feature the plan itself must include for this one to be sold as an extra: check-in scans the passes of the
     * guest list.
     */
    public function requiredFeature(): ?self
    {
        return $this === self::CheckIn ? self::GuestManagement : null;
    }

    /**
     * @return list<self>
     */
    public static function extras(): array
    {
        return array_values(array_filter(self::cases(), fn (self $feature) => $feature->isExtra()));
    }
}
