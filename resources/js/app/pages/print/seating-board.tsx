import { Head } from '@inertiajs/react';
import { useMemo } from 'react';
import { index } from '@/actions/App/Http/Controllers/Admin/SeatingController';
import { formatDate } from '@/lib/format';
import type { SeatingMode } from '@/lib/seating';
import {
    groupColors,
    layoutFromChart,
    placement,
    tablesName,
} from '@/lib/seating';
import type { Invitation, SeatingChart } from '@/types';
import PrintToolbar from './components/print-toolbar';

type Props = {
    invitation: Invitation;
    seating: SeatingChart;
    mode: SeatingMode;
};

type Entry = { id: number; name: string; tables: string };

/** The first letter a name is filed under, without its accent ("Á" under "A"). */
function initialOf(name: string): string {
    const letter = name
        .trim()
        .charAt(0)
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLocaleUpperCase('es');

    return /[A-ZÑ]/.test(letter) ? letter : '#';
}

/**
 * "Encuentra tu mesa": the board at the entrance with every seated guest in alphabetical order and their table, filed
 * under their initial. Guests without a table, or who will not come, are left out.
 */
export default function SeatingBoardPrint({ invitation, seating, mode }: Props) {
    const sections = useMemo(() => {
        const layout = layoutFromChart(seating);
        const seated = placement(layout, seating.guests, mode, groupColors([]));
        const labelOf = new Map(
            layout.tables.map((table) => [table.key, table.label]),
        );

        const entries: Entry[] = seating.guests
            .filter((guest) => seated.tablesOf[guest.id]?.length)
            .map((guest) => ({
                id: guest.id,
                name: guest.name,
                tables: tablesName([
                    ...new Set(
                        seated.tablesOf[guest.id].map(
                            (key) => labelOf.get(key) ?? '',
                        ),
                    ),
                ]),
            }))
            .sort((a, b) =>
                a.name.localeCompare(b.name, 'es', {
                    sensitivity: 'base',
                    numeric: true,
                }),
            );

        const byInitial = new Map<string, Entry[]>();
        entries.forEach((entry) => {
            const initial = initialOf(entry.name);
            byInitial.set(initial, [...(byInitial.get(initial) ?? []), entry]);
        });

        return [...byInitial.entries()];
    }, [seating, mode]);

    const count = sections.reduce((sum, [, entries]) => sum + entries.length, 0);

    return (
        <>
            <Head title={`Encuentra tu mesa · ${invitation.title}`} />
            <style>{'@page { size: letter portrait; margin: 12mm; }'}</style>

            <PrintToolbar
                backHref={index.url(invitation.slug)}
                backLabel="Volver al croquis"
            >
                {count === 1 ? '1 invitado' : `${count} invitados`} con mesa, en
                hoja carta vertical. Para un cartel más grande, imprímanlo
                ampliado.
            </PrintToolbar>

            <main className="mx-auto my-6 max-w-[216mm] bg-background p-[12mm] shadow-sm print:m-0 print:max-w-none print:p-0 print:shadow-none">
                <header className="mb-8 text-center">
                    <p className="font-script text-5xl leading-tight text-primary">
                        Encuentra tu mesa
                    </p>
                    <h1 className="mt-2 font-serif text-2xl tracking-wide">
                        {invitation.title}
                    </h1>
                    {invitation.event_date && (
                        <p className="mt-1 font-serif text-sm tracking-[0.2em] text-muted-foreground uppercase">
                            {formatDate(invitation.event_date)}
                        </p>
                    )}
                    <div className="mx-auto mt-4 h-px w-24 bg-primary/50" />
                </header>

                {count === 0 ? (
                    <p className="text-center text-muted-foreground print:hidden">
                        Todavía no hay invitados sentados en el croquis.
                    </p>
                ) : (
                    <div className="columns-2 gap-10 font-serif">
                        {sections.map(([initial, entries]) => (
                            <section key={initial} className="mb-4">
                                <h2 className="mb-1 break-after-avoid border-b border-primary/30 text-xl font-semibold text-primary">
                                    {initial}
                                </h2>
                                <ul>
                                    {entries.map((entry) => (
                                        <li
                                            key={entry.id}
                                            className="flex items-baseline gap-2 py-0.5 text-[15px] break-inside-avoid"
                                        >
                                            <span>{entry.name}</span>
                                            <span
                                                aria-hidden
                                                className="min-w-4 flex-1 border-b border-dotted border-foreground/30"
                                            />
                                            <span className="shrink-0 font-semibold whitespace-nowrap">
                                                {entry.tables}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </div>
                )}
            </main>
        </>
    );
}
