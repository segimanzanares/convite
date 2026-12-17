import { Link } from '@inertiajs/react';
import { CheckIcon, ChevronRightIcon } from 'lucide-react';
import { index as guestsIndex } from '@/actions/App/Http/Controllers/Admin/GuestController';
import { index as galleryIndex } from '@/actions/App/Http/Controllers/Admin/LiveGalleryController';
import { index as rsvpsIndex } from '@/actions/App/Http/Controllers/Admin/RsvpController';
import { index as seatingIndex } from '@/actions/App/Http/Controllers/Admin/SeatingController';
import { index as wishesIndex } from '@/actions/App/Http/Controllers/Admin/WishController';
import { Button } from '@/components/ui/button';
import { STEP_COPY } from '@/lib/help';
import { cn } from '@/lib/utils';
import type { GettingStartedStep, InvitationProgress } from '@/types';

/** The panel page where each step is done. */
const STEP_PAGES: Record<
    GettingStartedStep['step'],
    typeof guestsIndex | typeof rsvpsIndex
> = {
    guests: guestsIndex,
    send: guestsIndex,
    rsvps: rsvpsIndex,
    seating: seatingIndex,
    wishes: wishesIndex,
    gallery: galleryIndex,
    check_in: guestsIndex,
};

/**
 * The client's checklist of what to do in the panel before the event, for the features of their plan. Each step is
 * ticked off when the panel sees it done; the first one left is open, with its explanation and a button to its page.
 * It goes away once every step is done.
 */
export default function GettingStarted({
    progress,
}: {
    progress: InvitationProgress;
}) {
    const { invitation, steps, guests, rsvps } = progress;
    const done = steps.filter((step) => step.done).length;
    const current = steps.find((step) => !step.done);

    if (!current) {
        return null;
    }

    // What is left of a step that is counted, e.g. the invitations not sent yet
    const detail = (step: GettingStartedStep['step']): string | null => {
        if (step === 'send' && guests && guests.total > 0) {
            return `${guests.sent} de ${guests.total} enviadas`;
        }

        if (step === 'rsvps' && guests && rsvps && guests.total > 0) {
            return rsvps.pending === 1
                ? 'Falta 1 por responder'
                : `Faltan ${rsvps.pending} por responder`;
        }

        return null;
    };

    // Guests only open a published invitation, so it is not sent before
    const waitsForPublishing = (step: GettingStartedStep['step']) =>
        step === 'send' && invitation.status !== 'published';

    return (
        <section
            aria-label="Primeros pasos"
            className="bg-muted/40 space-y-4 rounded-xl border p-4"
        >
            <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-medium">Primeros pasos</h3>
                    <span className="text-muted-foreground text-sm tabular-nums">
                        {done} de {steps.length} listos
                    </span>
                </div>
                <div
                    className="bg-muted h-1.5 overflow-hidden rounded-full"
                    role="progressbar"
                    aria-label="Primeros pasos"
                    aria-valuenow={done}
                    aria-valuemin={0}
                    aria-valuemax={steps.length}
                >
                    <div
                        className="bg-primary h-full rounded-full"
                        style={{ width: `${(done / steps.length) * 100}%` }}
                    />
                </div>
            </div>

            <ol className="space-y-1">
                {steps.map(({ step, done: isDone }, index) => {
                    const copy = STEP_COPY[step];
                    const isCurrent = step === current.step;
                    const href = STEP_PAGES[step](invitation.slug);
                    const stepDetail = detail(step);

                    return (
                        <li
                            key={step}
                            className={cn(
                                'flex gap-3 rounded-lg p-2',
                                isCurrent && 'bg-background border',
                            )}
                        >
                            <span
                                className={cn(
                                    'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium',
                                    isDone &&
                                        'bg-primary border-primary text-primary-foreground',
                                    isCurrent && 'border-primary text-primary',
                                )}
                            >
                                {isDone ? (
                                    <CheckIcon className="size-3.5" />
                                ) : (
                                    index + 1
                                )}
                            </span>

                            {isCurrent ? (
                                <div className="min-w-0 flex-1 space-y-2">
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium">
                                            {copy.title}
                                        </p>
                                        <p className="text-muted-foreground text-sm">
                                            {waitsForPublishing(step)
                                                ? 'Podrás enviarlas en cuanto tu invitación esté publicada.'
                                                : copy.text}
                                        </p>
                                        {stepDetail && (
                                            <p className="text-muted-foreground text-xs">
                                                {stepDetail}
                                            </p>
                                        )}
                                    </div>
                                    {!waitsForPublishing(step) && (
                                        <Button size="sm" asChild>
                                            <Link href={href}>
                                                {copy.action}
                                                <ChevronRightIcon />
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <Link
                                    href={href}
                                    className={cn(
                                        'flex min-w-0 flex-1 flex-col self-center text-sm hover:underline sm:flex-row sm:items-center sm:justify-between sm:gap-2',
                                        isDone && 'text-muted-foreground',
                                    )}
                                >
                                    <span>{copy.title}</span>
                                    {!isDone && stepDetail && (
                                        <span className="text-muted-foreground text-xs sm:shrink-0">
                                            {stepDetail}
                                        </span>
                                    )}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
