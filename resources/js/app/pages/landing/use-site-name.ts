import { usePage } from '@inertiajs/react';

/** Who the pages outside the panel speak for: Convite or, on a partner's site, the partner. */
export function useSiteName(): string {
    return usePage().props.site?.name ?? 'Convite';
}
