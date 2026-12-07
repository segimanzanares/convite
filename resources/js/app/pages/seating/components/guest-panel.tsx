import { SearchIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { SeatingMode } from '@/lib/seating';
import { seatsNeeded } from '@/lib/seating';
import { cn } from '@/lib/utils';
import type { SeatingGuest } from '@/types';

type Props = {
    guests: SeatingGuest[];
    mode: SeatingMode;
    /** Seats each guest still needs, by id. */
    remaining: Record<number, number>;
    /** Names of the tables each guest sits at, by id. */
    tablesByGuest: Record<number, string[]>;
    pickedId: number | null;
    /** The groups to filter by, in the chart's order. */
    groups: string[];
    colorOf: (group: string | null) => string;
    onGuestPointerDown: (
        event: ReactPointerEvent<HTMLElement>,
        guestId: number,
    ) => void;
    /** Enter or space on a guest: seat them at the selected table, or pick them. */
    onGuestActivate: (guestId: number) => void;
    onHover: (guestId: number | null) => void;
};

function rsvpLabel(guest: SeatingGuest): string {
    if (!guest.rsvp) {
        return 'Sin respuesta';
    }

    return guest.rsvp.attending
        ? `Confirmó ${guest.rsvp.seats_confirmed} de ${guest.seats}`
        : 'No asistirá';
}

/** The guests to seat: those still without a table, or all of them, to drag onto the plan. */
export default function GuestPanel({
    guests,
    mode,
    remaining,
    tablesByGuest,
    pickedId,
    groups,
    colorOf,
    onGuestPointerDown,
    onGuestActivate,
    onHover,
}: Props) {
    const [tab, setTab] = useState<'waiting' | 'all'>('waiting');
    const [search, setSearch] = useState('');
    // A group's name, '' for guests without one, null for every guest
    const [group, setGroup] = useState<string | null>(null);
    const present = groups.filter((name) =>
        guests.some((guest) => guest.group === name),
    );
    const hasUngrouped = guests.some((guest) => guest.group === null);

    const waiting = guests.filter((guest) => (remaining[guest.id] ?? 0) > 0);

    const shown = useMemo(() => {
        const term = search.trim().toLocaleLowerCase('es');
        const list = (tab === 'waiting' ? waiting : guests).filter(
            (guest) => group === null || (guest.group ?? '') === group,
        );

        return term
            ? list.filter((guest) =>
                  guest.name.toLocaleLowerCase('es').includes(term),
              )
            : list;
    }, [guests, waiting, tab, search, group]);

    return (
        <section className="flex flex-col">
            <div className="space-y-3 p-4 pb-2">
                <h2 className="font-medium">Invitados</h2>
                <div className="relative">
                    <SearchIcon className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
                    <Input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Buscar invitado"
                        className="pl-8"
                        aria-label="Buscar invitado"
                    />
                </div>
                <ToggleGroup
                    type="single"
                    variant="outline"
                    value={tab}
                    onValueChange={(value) =>
                        value && setTab(value as 'waiting' | 'all')
                    }
                    className="w-full"
                >
                    <ToggleGroupItem value="waiting" className="flex-1">
                        Sin mesa ({waiting.length})
                    </ToggleGroupItem>
                    <ToggleGroupItem value="all" className="flex-1">
                        Todos ({guests.length})
                    </ToggleGroupItem>
                </ToggleGroup>
                {present.length > 0 && (
                    <div className="flex flex-wrap gap-1" aria-label="Filtrar por grupo">
                        {[
                            { value: null, label: 'Todos los grupos' },
                            ...present.map((name) => ({ value: name, label: name })),
                            ...(hasUngrouped ? [{ value: '', label: 'Sin grupo' }] : []),
                        ].map((option) => (
                            <button
                                key={option.value ?? 'all'}
                                type="button"
                                aria-pressed={group === option.value}
                                onClick={() => setGroup(option.value)}
                                className={cn(
                                    'focus-visible:ring-ring flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs outline-none focus-visible:ring-2',
                                    group === option.value
                                        ? 'bg-foreground text-background border-foreground'
                                        : 'text-muted-foreground hover:bg-accent',
                                )}
                            >
                                {option.value !== null && (
                                    <span
                                        className="size-2 rounded-full"
                                        style={{
                                            background: colorOf(option.value || null),
                                        }}
                                    />
                                )}
                                {option.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <ul
                className="space-y-0.5 px-2 pb-4"
                onPointerLeave={() => onHover(null)}
            >
                {shown.length === 0 ? (
                    <li className="text-muted-foreground p-6 text-center text-sm">
                        {guests.length === 0
                            ? 'La lista de invitados está vacía. Agrégalos en la sección Invitados.'
                            : tab === 'waiting' && !search
                              ? 'Todos los invitados tienen mesa.'
                              : 'Ningún invitado coincide.'}
                    </li>
                ) : (
                    shown.map((guest) => {
                        const needed = seatsNeeded(guest, mode);
                        const left = Math.max(remaining[guest.id] ?? 0, 0);
                        const tables = tablesByGuest[guest.id] ?? [];

                        return (
                            <li
                                key={guest.id}
                                role="button"
                                tabIndex={0}
                                aria-pressed={pickedId === guest.id}
                                aria-label={`Sentar a ${guest.name}`}
                                onPointerDown={(event) =>
                                    onGuestPointerDown(event, guest.id)
                                }
                                onPointerEnter={() => onHover(guest.id)}
                                onKeyDown={(event) => {
                                    if (
                                        event.key === 'Enter' ||
                                        event.key === ' '
                                    ) {
                                        event.preventDefault();
                                        onGuestActivate(guest.id);
                                    }
                                }}
                                className={cn(
                                    'hover:bg-accent focus-visible:ring-ring flex cursor-grab touch-pan-y items-center gap-3 rounded-md border border-transparent px-2 py-2 outline-none select-none focus-visible:ring-2',
                                    pickedId === guest.id &&
                                        'border-primary bg-primary/10',
                                )}
                            >
                                <span
                                    className="size-2.5 flex-none rounded-full"
                                    style={{ background: colorOf(guest.group) }}
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">
                                        {guest.name}
                                    </p>
                                    <p className="text-muted-foreground truncate text-xs">
                                        {guest.group && `${guest.group} · `}
                                        {rsvpLabel(guest)}
                                        {tables.length > 0 &&
                                            ` · ${tables.join(', ')}`}
                                    </p>
                                </div>
                                <span
                                    className="text-sm font-semibold whitespace-nowrap tabular-nums"
                                    title="Lugares sin mesa"
                                >
                                    {needed === 0
                                        ? '—'
                                        : left === 0
                                          ? '✓'
                                          : left < needed
                                            ? `${left} de ${needed}`
                                            : needed}
                                </span>
                            </li>
                        );
                    })
                )}
            </ul>
        </section>
    );
}
