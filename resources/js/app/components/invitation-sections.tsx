import { Link } from '@inertiajs/react';
import {
    ArmchairIcon,
    BookHeartIcon,
    ClipboardCheckIcon,
    ImagesIcon,
    UsersIcon,
} from 'lucide-react';
import { index as guestsIndex } from '@/actions/App/Http/Controllers/Admin/GuestController';
import { index as galleryIndex } from '@/actions/App/Http/Controllers/Admin/LiveGalleryController';
import { index as rsvpsIndex } from '@/actions/App/Http/Controllers/Admin/RsvpController';
import { index as seatingIndex } from '@/actions/App/Http/Controllers/Admin/SeatingController';
import { index as wishesIndex } from '@/actions/App/Http/Controllers/Admin/WishController';
import { Button } from '@/components/ui/button';
import { invitationSections } from '@/lib/invitation-sections';
import type { Invitation } from '@/types';

/** Links to the guest list, the RSVPs, the seating chart, the live gallery and the wishes book of an invitation, for the sections its plan includes. */
export default function InvitationSectionLinks({
    invitation,
    size = 'sm',
}: {
    invitation: Invitation;
    size?: 'sm' | 'default';
}) {
    const sections = invitationSections(invitation);

    return (
        <>
            {sections.guests && (
                <Button variant="outline" size={size} asChild>
                    <Link href={guestsIndex(invitation.slug)}>
                        <UsersIcon />
                        Invitados
                    </Link>
                </Button>
            )}
            {sections.rsvps && (
                <Button variant="outline" size={size} asChild>
                    <Link href={rsvpsIndex(invitation.slug)}>
                        <ClipboardCheckIcon />
                        Confirmaciones
                    </Link>
                </Button>
            )}
            {sections.seating && (
                <Button variant="outline" size={size} asChild>
                    <Link href={seatingIndex(invitation.slug)}>
                        <ArmchairIcon />
                        Mesas
                    </Link>
                </Button>
            )}
            {sections.gallery && (
                <Button variant="outline" size={size} asChild>
                    <Link href={galleryIndex(invitation.slug)}>
                        <ImagesIcon />
                        Galería
                    </Link>
                </Button>
            )}
            {sections.wishes && (
                <Button variant="outline" size={size} asChild>
                    <Link href={wishesIndex(invitation.slug)}>
                        <BookHeartIcon />
                        Deseos
                    </Link>
                </Button>
            )}
        </>
    );
}
