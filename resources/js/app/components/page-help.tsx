import { CircleHelpIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { PAGE_HELP, helpTips } from '@/lib/help';
import type { HelpTopic } from '@/lib/help';
import type { Invitation } from '@/types';

/**
 * A "?" button that opens a side sheet explaining how to use the page, with the tips that apply to the invitation's
 * plan. Without an invitation (the demos) it leaves out the tips that depend on one.
 */
export default function PageHelp({
    topic,
    invitation,
}: {
    topic: HelpTopic;
    invitation?: Invitation;
}) {
    const help = PAGE_HELP[topic];
    const tips = helpTips(topic, invitation);

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Ayuda">
                    <CircleHelpIcon />
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full overflow-y-auto sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>{help.title}</SheetTitle>
                    <SheetDescription>{help.description}</SheetDescription>
                </SheetHeader>
                <ol className="space-y-5 px-4 pb-6">
                    {tips.map((tip, index) => (
                        <li key={tip.title} className="flex gap-3">
                            <span className="bg-primary text-primary-foreground flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium">
                                {index + 1}
                            </span>
                            <div className="space-y-1">
                                <p className="text-sm font-medium">
                                    {tip.title}
                                </p>
                                <p className="text-muted-foreground text-sm">
                                    {tip.text}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </SheetContent>
        </Sheet>
    );
}
