import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * What a panel page shows while it has nothing to list: what will be there, how to start, and the buttons that do.
 */
export default function EmptyState({
    icon: Icon,
    title,
    children,
    actions,
}: {
    icon: LucideIcon;
    title: string;
    children: ReactNode;
    actions?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-10 text-center">
            <Icon className="text-muted-foreground size-8" aria-hidden />
            <div className="max-w-md space-y-1">
                <h3 className="font-medium">{title}</h3>
                <div className="text-muted-foreground space-y-2 text-sm">
                    {children}
                </div>
            </div>
            {actions && (
                <div className="flex flex-wrap justify-center gap-2">
                    {actions}
                </div>
            )}
        </div>
    );
}
