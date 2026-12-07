import { useLayoutEffect } from 'react';
import type { ReactNode } from 'react';
import { forceLightAppearance } from '@/hooks/use-appearance';

/**
 * Frame of the panel's printable pages (the seating chart and its board): a white sheet without the panel's chrome,
 * always in light mode, so the screen shows what the printer gets. Leaving restores the user's appearance.
 */
export default function PrintLayout({ children }: { children: ReactNode }) {
    // Before the first paint, so a user in dark mode does not see it flash
    useLayoutEffect(() => {
        forceLightAppearance(true);

        return () => forceLightAppearance(false);
    }, []);

    return (
        <div className="min-h-screen bg-muted/40 text-foreground [print-color-adjust:exact] print:bg-white">
            {children}
        </div>
    );
}
