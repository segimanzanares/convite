import { Head } from '@inertiajs/react';
import { useMemo } from 'react';
import { index } from '@/actions/App/Http/Controllers/Admin/SeatingController';
import { SeatingPlan } from '@/components/seating-plan';
import { formatDate } from '@/lib/format';
import type { SeatingMode } from '@/lib/seating';
import {
    groupColors,
    hasSeats,
    layoutFromChart,
    placement,
    tableName,
    UNGROUPED_COLOR,
} from '@/lib/seating';
import type { Invitation, SeatingChart } from '@/types';
import PrintToolbar from './components/print-toolbar';

type Props = {
    invitation: Invitation;
    seating: SeatingChart;
    mode: SeatingMode;
};

/**
 * The seating chart on paper, for the venue and the coordinator: the plan with every chair coloured by group, then
 * each table with who sits at it and the guests still without a table.
 */
export default function SeatingChartPrint({ invitation, seating, mode }: Props) {
    const layout = useMemo(() => layoutFromChart(seating), [seating]);
    const colorOf = useMemo(() => groupColors(seating.groups), [seating.groups]);
    const seated = placement(layout, seating.guests, mode, colorOf);

    const tables = layout.tables
        .filter((table) => hasSeats(table.shape))
        .sort((a, b) =>
            a.label.localeCompare(b.label, 'es', { numeric: true }),
        );
    const withoutTable = seating.guests.filter(
        (guest) => (seated.remaining[guest.id] ?? 0) > 0,
    );
    const capacity = tables.reduce((sum, table) => sum + table.capacity, 0);
    const taken = tables.reduce(
        (sum, table) => sum + (seated.occupied[table.key] ?? 0),
        0,
    );
    const usedGroups = [
        ...new Set(
            Object.values(seated.seated)
                .flat()
                .map(({ guest }) => guest.group),
        ),
    ].sort((a, b) => (a === null ? 1 : b === null ? -1 : 0));

    return (
        <>
            <Head title={`Croquis de mesas · ${invitation.title}`} />
            <style>{'@page { size: letter landscape; margin: 10mm; }'}</style>

            <PrintToolbar
                backHref={index.url(invitation.slug)}
                backLabel="Volver al croquis"
            >
                Lugares contados{' '}
                {mode === 'rsvp' ? 'según las respuestas' : 'según las invitaciones'}
                . Se imprime en hoja carta horizontal.
            </PrintToolbar>

            <main className="mx-auto max-w-6xl space-y-4 p-4 print:max-w-none print:space-y-0 print:p-0">
                <section className="rounded-lg bg-background p-6 shadow-sm break-after-page print:rounded-none print:p-0 print:shadow-none">
                    <header className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b pb-3">
                        <div>
                            <h1 className="text-xl font-semibold">
                                Croquis de mesas
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {invitation.title}
                                {invitation.event_date &&
                                    ` · ${formatDate(invitation.event_date)}`}
                            </p>
                        </div>
                        <dl className="flex gap-5 text-sm">
                            <Figure label="mesas" value={tables.length} />
                            <Figure label="lugares" value={capacity} />
                            <Figure label="sentados" value={taken} />
                            <Figure
                                label="sin mesa"
                                value={withoutTable.reduce(
                                    (sum, guest) =>
                                        sum + (seated.remaining[guest.id] ?? 0),
                                    0,
                                )}
                            />
                        </dl>
                    </header>

                    <SeatingPlan
                        room={layout.room}
                        tables={layout.tables}
                        owners={seated.owners}
                        occupied={seated.occupied}
                        className="mx-auto block h-auto max-h-[150mm] w-full"
                    />

                    {usedGroups.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                            {usedGroups.map((group) => (
                                <li
                                    key={group ?? ''}
                                    className="flex items-center gap-1.5"
                                >
                                    <span
                                        className="size-3 rounded-sm"
                                        style={{
                                            background:
                                                group === null
                                                    ? UNGROUPED_COLOR
                                                    : colorOf(group),
                                        }}
                                    />
                                    {group ?? 'Sin grupo'}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="rounded-lg bg-background p-6 shadow-sm print:rounded-none print:p-0 print:shadow-none">
                    <h2 className="mb-3 border-b pb-2 text-lg font-semibold">
                        Invitados por mesa
                    </h2>

                    {tables.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            El croquis todavía no tiene mesas.
                        </p>
                    ) : (
                        <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 print:columns-3">
                            {tables.map((table) => {
                                const guests = seated.seated[table.key] ?? [];
                                const occupied = seated.occupied[table.key] ?? 0;

                                return (
                                    <article
                                        key={table.key}
                                        className="mb-4 break-inside-avoid text-sm"
                                    >
                                        <h3 className="flex items-baseline justify-between border-b border-foreground/20 pb-1 font-semibold">
                                            {tableName(table.label)}
                                            <span
                                                className={
                                                    occupied > table.capacity
                                                        ? 'text-destructive tabular-nums'
                                                        : 'font-normal text-muted-foreground tabular-nums'
                                                }
                                            >
                                                {occupied}/{table.capacity}
                                            </span>
                                        </h3>
                                        {guests.length === 0 ? (
                                            <p className="pt-1 text-muted-foreground">
                                                Sin invitados
                                            </p>
                                        ) : (
                                            <ul className="divide-y">
                                                {guests.map(({ guest, seats }) => (
                                                    <GuestRow
                                                        key={guest.id}
                                                        name={guest.name}
                                                        seats={seats}
                                                        color={colorOf(guest.group)}
                                                    />
                                                ))}
                                            </ul>
                                        )}
                                    </article>
                                );
                            })}

                            {withoutTable.length > 0 && (
                                <article className="mb-4 break-inside-avoid text-sm">
                                    <h3 className="border-b border-destructive/40 pb-1 font-semibold text-destructive">
                                        Sin mesa
                                    </h3>
                                    <ul className="divide-y">
                                        {withoutTable.map((guest) => (
                                            <GuestRow
                                                key={guest.id}
                                                name={guest.name}
                                                seats={seated.remaining[guest.id]}
                                                color={colorOf(guest.group)}
                                            />
                                        ))}
                                    </ul>
                                </article>
                            )}
                        </div>
                    )}
                </section>
            </main>
        </>
    );
}

function Figure({ label, value }: { label: string; value: number }) {
    return (
        <div className="text-center">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-base font-semibold tabular-nums">{value}</dd>
        </div>
    );
}

function GuestRow({
    name,
    seats,
    color,
}: {
    name: string;
    seats: number;
    color: string;
}) {
    return (
        <li className="flex items-center gap-2 py-1">
            <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: color }}
            />
            <span className="min-w-0 flex-1">{name}</span>
            <span className="text-muted-foreground tabular-nums">{seats}</span>
        </li>
    );
}
