import { Head } from '@inertiajs/react';
import {
    board,
    index,
    print,
    update,
} from '@/actions/App/Http/Controllers/Admin/SeatingController';
import { invitationBreadcrumbs } from '@/lib/invitation-sections';
import type { Auth, Invitation, SeatingChart } from '@/types';
import SeatingEditor from './components/seating-editor';

type Props = {
    invitation: Invitation;
    seating: SeatingChart;
};

/**
 * The invitation's seating chart in the panel, saved as it changes. Loading the saved chart after a conflict reloads
 * it with a new revision, which mounts the editor afresh.
 */
export default function SeatingIndex({ invitation, seating }: Props) {
    return (
        <>
            <Head title={`Croquis de mesas · ${invitation.title}`} />
            <SeatingEditor
                key={seating.revision}
                seating={seating}
                title={invitation.title}
                saveUrl={update.url(invitation.slug)}
                printUrls={{
                    chart: (mode) => print.url(invitation.slug, { query: { mode } }),
                    board: (mode) => board.url(invitation.slug, { query: { mode } }),
                }}
            />
        </>
    );
}

SeatingIndex.layout = (props: Props & { auth: Auth }) => ({
    breadcrumbs: invitationBreadcrumbs(props.auth.user.role, props.invitation, {
        title: 'Croquis de mesas',
        href: index(props.invitation.slug),
    }),
});
