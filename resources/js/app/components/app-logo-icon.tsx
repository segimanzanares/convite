import { usePage } from '@inertiajs/react';
import type { ImgHTMLAttributes } from 'react';
import conviteIcon from '@/assets/images/convite-icon.webp';

/**
 * Convite's icon or, on a partner's site, their logo, or the initial of their name when they have none.
 */
export default function AppLogoIcon(
    props: ImgHTMLAttributes<HTMLImageElement>,
) {
    const { site } = usePage().props;
    const className = `object-contain ${props.className ?? ''}`;

    if (site && !site.logo_url) {
        return (
            <span
                aria-hidden="true"
                className={`flex items-center justify-center rounded-md bg-primary font-semibold text-primary-foreground ${props.className ?? ''}`}
            >
                {site.name.charAt(0).toUpperCase()}
            </span>
        );
    }

    return (
        <img
            src={site?.logo_url ?? conviteIcon}
            alt=""
            aria-hidden="true"
            {...props}
            className={className}
        />
    );
}
