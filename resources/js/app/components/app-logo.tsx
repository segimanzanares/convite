import { usePage } from '@inertiajs/react';

import AppLogoIcon from '@/components/app-logo-icon';

/**
 * The sidebar's brand: Convite's icon and name or, on a partner's site, their logo (or their initial and name).
 */
export default function AppLogo() {
    const { name, site } = usePage().props;

    if (site?.logo_url) {
        return (
            <img
                src={site.logo_url}
                alt={site.name}
                className="h-8 max-w-40 object-contain object-left"
            />
        );
    }

    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center">
                <AppLogoIcon className="size-7" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">
                    {name}
                </span>
            </div>
        </>
    );
}
