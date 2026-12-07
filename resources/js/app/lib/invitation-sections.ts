import {
    index as invitationsIndex,
    mine,
} from '@/actions/App/Http/Controllers/Admin/InvitationController';
import { index as videoIndex } from '@/actions/App/Http/Controllers/Admin/InvitationVideoController';
import { index as galleryIndex } from '@/actions/App/Http/Controllers/Admin/LiveGalleryController';
import type { BreadcrumbItem, Invitation, UserRole } from '@/types';

/** Whether the invitation's plan includes a guest list, online RSVPs, the live gallery, the wishes book and the seating chart. */
export function invitationSections(invitation: Invitation) {
    const features = invitation.features ?? [];

    return {
        guests: features.includes('guest_management'),
        rsvps: features.includes('online_rsvp'),
        gallery: features.includes('live_gallery'),
        wishes: features.includes('wishes'),
        seating: features.includes('seating'),
    };
}

/**
 * Where the panel links an invitation: its public page, or, when it was sold with only a video or only the live
 * gallery (it has no public page then), its video or gallery page. Needs the order loaded, which sends offers_web.
 */
export function invitationLink(invitation: Invitation): {
    href: string;
    external: boolean;
} {
    if (invitation.offers_web !== false) {
        return { href: invitation.url, external: true };
    }

    return invitation.plan_type === 'live_gallery'
        ? { href: galleryIndex.url(invitation.slug), external: false }
        : { href: videoIndex.url(invitation.slug), external: false };
}

/** How the panel names an invitation without a public page, after what its order sold. */
export function withoutPageLabel(invitation: Invitation): string {
    return invitation.plan_type === 'live_gallery'
        ? 'Solo galería'
        : 'Solo video';
}

/** Breadcrumbs of a page that belongs to an invitation, starting at the listing each role sees. */
export function invitationBreadcrumbs(
    role: UserRole,
    invitation: Invitation,
    page: BreadcrumbItem,
): BreadcrumbItem[] {
    return [
        role === 'admin'
            ? { title: 'Invitaciones', href: invitationsIndex() }
            : { title: 'Mis invitaciones', href: mine() },
        { title: `${page.title} · ${invitation.title}`, href: page.href },
    ];
}
