import { createInertiaApp } from '@inertiajs/react';
import { GoogleAnalytics } from '@/components/google-analytics';
import { Toaster } from '@/components/ui/sonner';
import type { ComponentType } from 'react';
import { initializeTheme } from '@/hooks/use-appearance';
import PublicLayout from '@/layouts/public-layout';
import './app.css';

// Convite, or on a partner's site the partner (see resources/views/app.blade.php). A partner's site is another host,
// so it never changes within the SPA
const appName =
    document.querySelector<HTMLMetaElement>('meta[name="application-name"]')?.content ||
    import.meta.env.VITE_APP_NAME ||
    'Convite';

// Admin page components are named by their path under ./pages, e.g.
// "auth/login" or "settings/profile" (see app/Providers/FortifyServiceProvider).
// Besides the panel, this app serves the pages outside it: the landing page
// the door of the event, its live gallery and the demos' seating chart, with the same theme but always in light mode
// (see PublicLayout). It is one SPA: navigating between them is a visit.
const pages = import.meta.glob('./pages/**/*.tsx');

// The panel's layouts load with the first page that uses them, so the landing
// page (PublicLayout) does not download the sidebar and the auth screens.
// resolve() waits for them, and layout() then reads them already loaded.
const layoutModules = {
    app: () => import('@/layouts/app-layout'),
    auth: () => import('@/layouts/auth-layout'),
    print: () => import('@/layouts/print-layout'),
    settings: () => import('@/layouts/settings/layout'),
};

type LayoutKey = keyof typeof layoutModules;

const loadedLayouts: Partial<Record<LayoutKey, ComponentType>> = {};

function layoutKeys(name: string): LayoutKey[] {
    switch (true) {
        case name.startsWith('landing/') ||
            name.startsWith('check-in/') ||
            name.startsWith('live-gallery/') ||
            name.startsWith('brief/') ||
            name === 'seating/demo':
            return [];
        case name.startsWith('print/'):
            return ['print'];
        case name.startsWith('auth/'):
            return ['auth'];
        case name.startsWith('settings/'):
            return ['app', 'settings'];
        default:
            return ['app'];
    }
}

async function loadLayouts(name: string): Promise<void> {
    await Promise.all(
        layoutKeys(name).map(async (key) => {
            loadedLayouts[key] ??= (await layoutModules[key]()).default as ComponentType;
        }),
    );
}

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: async (name) => {
        const page = pages[`./pages/${name}.tsx`];

        if (!page) {
            throw new Error(`Inertia page not found: ${name}`);
        }

        const [module] = await Promise.all([page(), loadLayouts(name)]);

        return (module as { default: never }).default;
    },
    layout: (name) => {
        const layouts = layoutKeys(name).map((key) => loadedLayouts[key]!);

        if (layouts.length === 0) {
            return PublicLayout;
        }

        return layouts.length === 1 ? layouts[0] : layouts;
    },
    strictMode: true,
    withApp(app) {
        return (
            <>
                {app}
                <Toaster />
                <GoogleAnalytics />
            </>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
