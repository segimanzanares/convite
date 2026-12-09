import type { Client } from './client';
import type { PlanFeature, PlanType } from './plan';

export type InvitationStatus = 'draft' | 'published' | 'archived';

export type InvitationKind = 'wedding' | 'birthday' | 'xv' | 'baptism' | 'gender_reveal' | 'baby_shower';

export type InvitationSection =
    | 'family'
    | 'venues'
    | 'program'
    | 'gallery'
    | 'dress_code'
    | 'swatches'
    | 'gifts';

/** A design under resources/js/invitations/templates, as its template.json declares it. */
export type InvitationTemplate = {
    name: string;
    label: string;
    kind: InvitationKind;
    /** The optional sections its design shows. */
    sections: InvitationSection[];
    /** Made for one client: only offered to the invitation that uses it. */
    exclusive: boolean;
};

export type Invitation = {
    id: number;
    slug: string;
    /** Public URL of the invitation. */
    url: string;
    /** Folder of the template under resources/js/invitations/templates. */
    template: string;
    /** Name of the template as its template.json declares it, e.g. "Boda floral". */
    template_label: string;
    kind: InvitationKind | null;
    client_id: number | null;
    order_id: number | null;
    event_date: string | null;
    /** "HH:mm" */
    event_time: string | null;
    rsvp_deadline: string | null;
    status: InvitationStatus;
    title: string;
    description: string;
    og_image: string | null;
    guests_purged_at: string | null;
    /** When invitations:purge-uploads deleted its photos and music; its content still points to them. */
    uploads_purged_at: string | null;
    /** When the client last sent the information of their invitation from the brief form. */
    brief_submitted_at: string | null;
    /** Gender reveals only: whether the result was captured and when it was shown (never the result itself). */
    reveal: { captured: boolean; shown_at: string | null } | null;
    /** The features of the order's plan; only sent when the order was loaded. */
    features?: PlanFeature[];
    /** What the invitation's order sold, null without an order (the demos); only sent when the order was loaded. */
    plan_type?: PlanType | null;
    /** Whether the invitation has a web page at its url (false for a video invitation); only sent when the order was loaded. */
    offers_web?: boolean;
    /** The plan's guest limit, null without one; only sent when the order was loaded. */
    max_guests?: number | null;
    /** The most seats a guest may have under the plan; only sent when the order was loaded. */
    max_seats_per_guest?: number;
    /** The printable passes, null when the plan or template has none; only sent when the order was loaded. */
    guest_passes_url?: string | null;
    client?: Client;
};

/** A template's demo invitation, as sent by LandingController to the landing page. */
export type DemoInvitation = {
    slug: string;
    title: string;
    kind: InvitationKind | null;
    template_label: string;
    image: string | null;
    url: string;
};
