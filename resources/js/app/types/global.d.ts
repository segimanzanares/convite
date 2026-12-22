import type { Auth } from '@/types/auth';
import type { Site } from '@/types/site';

declare module 'react' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- must match React's declaration to merge with it
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            /** The partner whose site the page is on (see App\\Services\\SiteService); null on Convite's. */
            site: Site | null;
            [key: string]: unknown;
        };
    }
}
