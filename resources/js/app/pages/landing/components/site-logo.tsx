import { usePage } from '@inertiajs/react';
import logoNegativo from '@/assets/images/logo-negativo.webp';
import { cn } from '@/lib/utils';

/**
 * The brand of the header and footer, on their dark background: Convite's logo in white or, on a partner's site,
 * their logo, or their name when they have none.
 */
export function SiteLogo({ className }: { className?: string }) {
    const { site } = usePage().props;

    if (site?.logo_url) {
        return <img src={site.logo_url} alt={site.name} className={cn('w-auto max-w-48 object-contain', className)} />;
    }

    if (site) {
        return <span className="font-serif text-2xl leading-none font-semibold text-white sm:text-3xl">{site.name}</span>;
    }

    return <img src={logoNegativo} alt="Convite — Invitaciones digitales" width={432} height={144} className={cn('w-auto', className)} />;
}
