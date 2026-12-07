import { Link } from '@inertiajs/react';
import { ArrowLeftIcon, PrinterIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

/** The bar above a printable page, left out of the printout: back to the panel, a note and the print button. */
export default function PrintToolbar({
    backHref,
    backLabel,
    children,
}: {
    backHref: string;
    backLabel: string;
    children?: ReactNode;
}) {
    return (
        <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur print:hidden">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
                <Button asChild variant="ghost">
                    <Link href={backHref}>
                        <ArrowLeftIcon />
                        {backLabel}
                    </Link>
                </Button>
                <p className="text-sm text-muted-foreground">{children}</p>
                <Button onClick={() => window.print()}>
                    <PrinterIcon />
                    Imprimir
                </Button>
            </div>
        </div>
    );
}
