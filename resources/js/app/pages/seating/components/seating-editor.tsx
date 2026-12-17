import { router, useHttp } from '@inertiajs/react';
import {
    CheckIcon,
    CloudOffIcon,
    LoaderIcon,
    PrinterIcon,
    ChevronDownIcon,
    SparklesIcon,
    Undo2Icon,
} from 'lucide-react';
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { toast } from 'sonner';
import Heading from '@/components/heading';
import PageHelp from '@/components/page-help';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuCheckboxItem,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { ArrangeOptions, SeatingLayout, SeatingMode } from '@/lib/seating';
import {
    autoArrange,
    defaultArrangeOptions,
    layoutFromChart,
    fixtureSizes,
    groupColors,
    hasSeats,
    nextTableNumber,
    normalizeAssignments,
    placement,
    tableName,
    tableShapes,
} from '@/lib/seating';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type {
    SeatingAssignment,
    SeatingChart,
    SeatingRoom,
    SeatingTable,
    TableShape,
} from '@/types';
import GuestPanel from './guest-panel';
import SeatingCanvas from './seating-canvas';
import ShapeRail from './shape-rail';
import type { SeatedRow } from './table-inspector';
import TableInspector from './table-inspector';

type Props = {
    seating: SeatingChart;
    /** What the chart is of, under the page's heading. */
    title: string;
    /** Where the chart is saved; null for a demo, whose changes only stay on the screen. */
    saveUrl: string | null;
    /** The printable chart and board in a count mode; without them there is no print menu. */
    printUrls?: { chart: (mode: SeatingMode) => string; board: (mode: SeatingMode) => string };
    /** Sizes the editor: by default it fills the panel's page below its header. */
    className?: string;
    /** Shown above the editor, e.g. a demo's notice. */
    children?: ReactNode;
};

type Plan = SeatingLayout;

type Payload = {
    revision: number;
    room: SeatingRoom;
    tables: (Omit<SeatingTable, 'key'> & { key: string })[];
    assignments: SeatingAssignment[];
};

/** `conflict`: someone else changed the chart since it was opened, and the page asks what to do. */
type SaveStatus = 'saved' | 'pending' | 'saving' | 'error' | 'conflict';

/** Where the browser remembers the options of the automatic arrangement. */
const ARRANGE_OPTIONS_KEY = 'convite.seating.arrange';

function storedArrangeOptions(): ArrangeOptions {
    try {
        return {
            ...defaultArrangeOptions,
            ...(JSON.parse(localStorage.getItem(ARRANGE_OPTIONS_KEY) ?? '{}') as Partial<ArrangeOptions>),
        };
    } catch {
        return defaultArrangeOptions;
    }
}

/** Moving a table with the arrows: 10 cm, or a metre with Shift. */
const NUDGE_STEP = 10;
const NUDGE_STEP_LARGE = 100;
/** Arrow presses closer than this are one change to undo. */
const NUDGE_UNDO_MS = 1000;

/** How long the plan waits after the last change before saving it. */
const SAVE_DELAY_MS = 800;
const HISTORY_LIMIT = 60;

/** Rename the keys of the tables the server just created to their ids. */
function withSavedKeys(plan: Plan, keys: Record<string, number>): Plan {
    const rename = (key: string) =>
        keys[key] !== undefined ? String(keys[key]) : key;

    return {
        ...plan,
        tables: plan.tables.map((table) => ({
            ...table,
            key: rename(table.key),
        })),
        assignments: plan.assignments.map((assignment) => ({
            ...assignment,
            table_key: rename(assignment.table_key),
        })),
    };
}

/**
 * The seating chart: a plan of the venue to lay out its tables (of every usual shape, plus the dance floor and the
 * stage) and seat each guest, as a whole family or group, by dragging them onto a table. Every change is saved on its
 * own a moment later, based on the revision of the chart it started from: when someone else saved it meanwhile, the
 * page asks whether to load theirs or save this one over it. The panel's page and the demos' render it.
 */
export default function SeatingEditor({
    seating,
    title,
    saveUrl,
    printUrls,
    className,
    children,
}: Props) {
    const guests = seating.guests;
    const [plan, setPlan] = useState<Plan>(() => layoutFromChart(seating));
    const [mode, setMode] = useState<SeatingMode>('rsvp');
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const [pickedId, setPickedId] = useState<number | null>(null);
    const [dropKey, setDropKey] = useState<string | null>(null);
    const [hoverId, setHoverId] = useState<number | null>(null);
    const [status, setStatus] = useState<SaveStatus>('saved');
    const [version, setVersion] = useState(0);

    const planRef = useRef(plan);
    const history = useRef<Plan[]>([]);
    const newKey = useRef(0);
    const viewCenter = useRef<(() => { x: number; y: number }) | null>(null);
    const saving = useRef(false);
    const saveAgain = useRef(false);
    const revision = useRef(seating.revision);
    const nudgedAt = useRef(0);
    const [conflict, setConflict] = useState<SeatingChart | null>(null);
    const [arrangeOptions, setArrangeOptions] = useState(storedArrangeOptions);
    // No saving while the page asks what to do about someone else's changes
    const inConflict = useRef(false);

    const http = useHttp<Payload, { chart: SeatingChart; keys: Record<string, number> }>({
        revision: seating.revision,
        room: seating.room,
        tables: [],
        assignments: [],
    });

    const guestById = useMemo(
        () => new Map(guests.map((guest) => [guest.id, guest])),
        [guests],
    );
    const colorOf = useMemo(
        () => groupColors(seating.groups),
        [seating.groups],
    );
    const shapeLimits = useMemo(
        () => new Map(seating.shapes.map((shape) => [shape.value, shape])),
        [seating.shapes],
    );

    /** Apply a change to the plan; recorded changes can be undone, and every change is saved. */
    const change = useCallback(
        (next: (current: Plan) => Plan, record = true) => {
            if (record) {
                history.current = [
                    ...history.current.slice(-HISTORY_LIMIT + 1),
                    planRef.current,
                ];
            }

            setPlan((current) => next(current));
            setVersion((current) => current + 1);
            setStatus((current) =>
                current === 'saving' || current === 'conflict' ? current : 'pending',
            );
        },
        [],
    );

    const remember = useCallback(() => {
        history.current = [
            ...history.current.slice(-HISTORY_LIMIT + 1),
            planRef.current,
        ];
    }, []);

    const undo = useCallback(() => {
        const previous = history.current.pop();

        if (!previous) {
            toast('No hay nada que deshacer.');

            return;
        }

        setPlan(previous);
        setVersion((current) => current + 1);
        setStatus((current) =>
            current === 'saving' || current === 'conflict' ? current : 'pending',
        );
        setSelectedKey((key) =>
            key && previous.tables.some((table) => table.key === key)
                ? key
                : null,
        );
    }, []);

    // Saving: one request at a time; changes made meanwhile are saved right after it
    const save = useCallback(() => {
        // A demo keeps its changes on the screen only
        if (!saveUrl) {
            setStatus('saved');

            return;
        }

        if (inConflict.current) {
            return;
        }

        if (saving.current) {
            saveAgain.current = true;

            return;
        }

        const current = planRef.current;
        const payload: Payload = {
            revision: revision.current,
            room: current.room,
            tables: current.tables.map((table) => ({
                ...table,
                label:
                    table.label.trim() ||
                    (hasSeats(table.shape)
                        ? nextTableNumber(current.tables)
                        : tableShapes[table.shape].label),
            })),
            assignments: normalizeAssignments(current.assignments, guests),
        };

        saving.current = true;
        setStatus('saving');
        http.transform(() => payload);
        let stale: SeatingChart | null = null;
        http.put(saveUrl, {
            onHttpException: (response) => {
                if (response.status === 409) {
                    stale = (JSON.parse(String(response.data)) as { chart: SeatingChart }).chart;
                }
            },
            onError: (errors) => {
                const message = Object.values(errors)[0];
                toast.error(
                    message
                        ? `No se pudo guardar el croquis: ${message}`
                        : 'No se pudo guardar el croquis.',
                );
            },
        })
            .then((response) => {
                // A validation error answers nothing; onError told the user
                if (!response) {
                    setStatus('error');

                    return;
                }

                revision.current = response.chart.revision;
                const remap = (saved: Plan) => withSavedKeys(saved, response.keys);
                history.current = history.current.map(remap);
                setPlan(remap);
                setSelectedKey((key) =>
                    key && response.keys[key] !== undefined
                        ? String(response.keys[key])
                        : key,
                );
                setStatus(saveAgain.current ? 'pending' : 'saved');
            })
            .catch(() => {
                if (stale) {
                    saveAgain.current = false;
                    inConflict.current = true;
                    setConflict(stale);
                    setStatus('conflict');

                    return;
                }

                setStatus('error');
            })
            .finally(() => {
                saving.current = false;

                // Changes made while saving: the effect below schedules them
                if (saveAgain.current) {
                    saveAgain.current = false;
                    setVersion((current) => current + 1);
                }
            });
    }, [guests, http, saveUrl]);

    /** Save this chart over the one someone else saved, based on theirs. */
    const keepMine = () => {
        if (conflict) {
            revision.current = conflict.revision;
        }

        inConflict.current = false;
        setConflict(null);
        setStatus('pending');
        setVersion((current) => current + 1);
    };

    /** Drop the changes made here and load the chart as it is saved now, with any guests added meanwhile. */
    const loadTheirs = () => {
        inConflict.current = false;
        setConflict(null);
        setStatus('saved');
        router.reload({ only: ['seating'] });
    };

    // Only a change (a new version) schedules a save. `save` itself changes on every render (useHttp returns a new
    // object each time), so the timer calls the latest one through a ref instead of depending on it
    const saveRef = useRef(save);

    useLayoutEffect(() => {
        saveRef.current = save;
    }, [save]);

    useEffect(() => {
        if (version === 0) {
            return;
        }

        const timer = window.setTimeout(() => saveRef.current(), SAVE_DELAY_MS);

        return () => window.clearTimeout(timer);
    }, [version]);

    // Leaving with changes not saved yet
    useEffect(() => {
        if (status === 'saved') {
            return;
        }

        const warn = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener('beforeunload', warn);

        return () => window.removeEventListener('beforeunload', warn);
    }, [status]);

    const seated = placement(plan, guests, mode, colorOf);
    const tableByKey = new Map(plan.tables.map((table) => [table.key, table]));
    const owners = seated.owners;
    const tablesByGuest: Record<number, string[]> = Object.fromEntries(
        Object.entries(seated.tablesOf).map(([guestId, keys]) => [
            guestId,
            keys.map((key) => tableName(tableByKey.get(key)!.label)),
        ]),
    );

    const seatedTables = plan.tables.filter((table) => hasSeats(table.shape));
    const capacity = seatedTables.reduce((sum, table) => sum + table.capacity, 0);
    const taken = seatedTables.reduce(
        (sum, table) => sum + (seated.occupied[table.key] ?? 0),
        0,
    );
    const withoutTable = guests.reduce(
        (sum, guest) => sum + Math.max(seated.remaining[guest.id] ?? 0, 0),
        0,
    );
    const fullTables = seatedTables.filter(
        (table) => (seated.occupied[table.key] ?? 0) >= table.capacity,
    ).length;
    const overTables = seatedTables.filter(
        (table) => (seated.occupied[table.key] ?? 0) > table.capacity,
    ).length;

    const selected = selectedKey ? tableByKey.get(selectedKey) ?? null : null;

    // The groups of the guest list, in the chart's order, plus "no group" when some guest has none
    const legendGroups: (string | null)[] = [
        ...seating.groups.filter((group) =>
            guests.some((guest) => guest.group === group),
        ),
        ...(guests.some((guest) => guest.group === null) ? [null] : []),
    ];

    /** Seat as many of a guest's seats as the table has free; the rest stay without a table. */
    const seatGuest = (guestId: number, key: string) => {
        const table = tableByKey.get(key);
        const guest = guestById.get(guestId);

        if (!table || !guest || !hasSeats(table.shape)) {
            return;
        }

        const left = Math.max(seated.remaining[guestId] ?? 0, 0);
        const free = table.capacity - (seated.occupied[key] ?? 0);

        if (left === 0) {
            toast(`${guest.name} ya tiene mesa.`);

            return;
        }

        if (free <= 0) {
            toast(`${tableName(table.label)} está llena.`);

            return;
        }

        const seats = Math.min(left, free);
        change((current) => {
            const existing = current.assignments.findIndex(
                (assignment) =>
                    assignment.guest_id === guestId && assignment.table_key === key,
            );

            return {
                ...current,
                assignments:
                    existing === -1
                        ? [...current.assignments, { guest_id: guestId, table_key: key, seats }]
                        : current.assignments.map((assignment, position) =>
                              position === existing
                                  ? {
                                        ...assignment,
                                        seats:
                                            Math.min(
                                                assignment.seats,
                                                seated.effective[position],
                                            ) + seats,
                                    }
                                  : assignment,
                          ),
            };
        });

        toast(
            seats < left
                ? `Se sentaron ${seats} de ${left} de ${guest.name} en ${tableName(table.label)}; faltan ${left - seats} lugares.`
                : `${guest.name} → ${tableName(table.label)}`,
        );
        setPickedId(null);
        setSelectedKey(key);
    };

    const addTable = (shape: TableShape) => {
        const limits = shapeLimits.get(shape);
        const center = viewCenter.current?.() ?? {
            x: plan.room.width / 2,
            y: plan.room.height / 2,
        };
        const fixture = fixtureSizes[shape];
        const table: SeatingTable = {
            key: `new-${++newKey.current}`,
            label: hasSeats(shape)
                ? nextTableNumber(plan.tables)
                : tableShapes[shape].label,
            shape,
            capacity: limits?.default ?? 0,
            x: Math.round(Math.min(Math.max(center.x, 0), plan.room.width) / 10) * 10,
            y: Math.round(Math.min(Math.max(center.y, 0), plan.room.height) / 10) * 10,
            rotation: 0,
            options:
                shape === 'u_shape'
                    ? { inner_seats: true }
                    : fixture
                      ? { ...fixture }
                      : {},
        };

        change((current) => ({ ...current, tables: [...current.tables, table] }));
        setSelectedKey(table.key);
    };

    const updateTable = (
        key: string,
        changes: Partial<SeatingTable>,
        record = true,
    ) =>
        change(
            (current) => ({
                ...current,
                tables: current.tables.map((table) =>
                    table.key === key ? { ...table, ...changes } : table,
                ),
            }),
            record,
        );

    const deleteTable = (key: string) => {
        const table = tableByKey.get(key);
        change((current) => ({
            ...current,
            tables: current.tables.filter((candidate) => candidate.key !== key),
            assignments: current.assignments.filter(
                (assignment) => assignment.table_key !== key,
            ),
        }));
        setSelectedKey(null);

        if (table) {
            toast(`${hasSeats(table.shape) ? tableName(table.label) : table.label} eliminada.`, {
                action: { label: 'Deshacer', onClick: undo },
            });
        }
    };

    const duplicateTable = (key: string) => {
        const table = tableByKey.get(key);

        if (!table) {
            return;
        }

        const copy: SeatingTable = {
            ...table,
            options: { ...table.options },
            key: `new-${++newKey.current}`,
            label: hasSeats(table.shape) ? nextTableNumber(plan.tables) : table.label,
            x: Math.min(table.x + 80, plan.room.width),
            y: Math.min(table.y + 80, plan.room.height),
        };

        change((current) => ({ ...current, tables: [...current.tables, copy] }));
        setSelectedKey(copy.key);
    };

    const changeSeats = (position: number, delta: number) => {
        const assignment = plan.assignments[position];
        const table = tableByKey.get(assignment.table_key);
        const effective = seated.effective[position];

        if (delta > 0) {
            if ((seated.remaining[assignment.guest_id] ?? 0) <= 0) {
                toast('Ya están sentados todos sus lugares.');

                return;
            }

            if (table && (seated.occupied[table.key] ?? 0) >= table.capacity) {
                toast(`${tableName(table.label)} está llena.`);

                return;
            }
        }

        const seats = Math.min(assignment.seats, effective) + delta;
        change((current) => ({
            ...current,
            assignments:
                seats <= 0
                    ? current.assignments.filter((_, index) => index !== position)
                    : current.assignments.map((candidate, index) =>
                          index === position ? { ...candidate, seats } : candidate,
                      ),
        }));
    };

    const changeArrangeOptions = (changes: Partial<ArrangeOptions>) =>
        setArrangeOptions((current) => {
            const next = { ...current, ...changes };
            localStorage.setItem(ARRANGE_OPTIONS_KEY, JSON.stringify(next));

            return next;
        });

    const arrange = () => {
        const result = autoArrange(
            plan.tables,
            plan.assignments,
            guests,
            mode,
            arrangeOptions,
        );
        // Families left out because they fit at no table whole: the option to split them may help
        const splitHint = arrangeOptions.splitLarge
            ? ''
            : ' Para sentarlos en varias mesas, activa «Dividir familias que no caben en una mesa» en las opciones del acomodo.';

        if (result.placed === 0) {
            toast(
                withoutTable === 0
                    ? 'Todos los invitados tienen mesa.'
                    : `No hay una mesa libre con lugar para los invitados que faltan.${result.skipped ? splitHint : ''}`,
            );

            return;
        }

        change((current) => ({ ...current, assignments: result.assignments }));
        toast.success(
            `Se sentaron ${result.placed} invitados${result.skipped ? `; ${result.skipped} no caben completos en ninguna mesa libre.${splitHint}` : '.'}`,
            { action: { label: 'Deshacer', onClick: undo } },
        );
    };

    // Dragging a guest from the list onto a table; a tap picks them instead, to tap a table next
    const guestDrag = useRef<{
        guestId: number;
        startX: number;
        startY: number;
        ghost: HTMLElement | null;
        over: string | null;
    } | null>(null);
    const seatGuestRef = useRef(seatGuest);

    const onGuestPointerDown = (
        event: ReactPointerEvent<HTMLElement>,
        guestId: number,
    ) => {
        if (event.button !== 0) {
            return;
        }

        guestDrag.current = {
            guestId,
            startX: event.clientX,
            startY: event.clientY,
            ghost: null,
            over: null,
        };
    };

    useEffect(() => {
        const onMove = (event: PointerEvent) => {
            const current = guestDrag.current;

            if (!current) {
                return;
            }

            if (!current.ghost) {
                if (
                    Math.hypot(
                        event.clientX - current.startX,
                        event.clientY - current.startY,
                    ) < 6
                ) {
                    return;
                }

                const ghost = document.createElement('div');
                ghost.className =
                    'bg-primary text-primary-foreground pointer-events-none fixed z-50 translate-x-3 translate-y-3 rounded-full px-3 py-1.5 text-sm whitespace-nowrap shadow-lg';
                ghost.textContent = guestById.get(current.guestId)?.name ?? '';
                document.body.appendChild(ghost);
                current.ghost = ghost;
            }

            current.ghost.style.left = `${event.clientX}px`;
            current.ghost.style.top = `${event.clientY}px`;
            const over =
                document
                    .elementFromPoint(event.clientX, event.clientY)
                    ?.closest('[data-table]')
                    ?.getAttribute('data-table') ?? null;

            if (over !== current.over) {
                current.over = over;
                setDropKey(over);
            }
        };

        const onUp = () => {
            const current = guestDrag.current;
            guestDrag.current = null;

            if (!current) {
                return;
            }

            if (current.ghost) {
                current.ghost.remove();
                setDropKey(null);

                if (current.over) {
                    seatGuestRef.current(current.guestId, current.over);
                }

                return;
            }

            setPickedId((picked) =>
                picked === current.guestId ? null : current.guestId,
            );
        };

        const onCancel = () => {
            guestDrag.current?.ghost?.remove();
            guestDrag.current = null;
            setDropKey(null);
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);

        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onCancel);
        };
    }, [guestById]);

    const deleteTableRef = useRef(deleteTable);
    const updateTableRef = useRef(updateTable);

    // The window's listeners read the latest plan and handlers through these
    useLayoutEffect(() => {
        planRef.current = plan;
        seatGuestRef.current = seatGuest;
        deleteTableRef.current = deleteTable;
        updateTableRef.current = updateTable;
    });

    // Keyboard: undo, deselect, and move, turn or delete the selected table (Tab reaches each table on the plan)
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;

            if (target.closest('input, textarea, select, [role="combobox"]')) {
                return;
            }

            if ((event.ctrlKey || event.metaKey) && event.key === 'z') {
                event.preventDefault();
                undo();

                return;
            }

            if (event.key === 'Escape') {
                setPickedId(null);
                setSelectedKey(null);

                return;
            }

            const table = selectedKey
                ? planRef.current.tables.find((candidate) => candidate.key === selectedKey)
                : null;

            // Other buttons keep their keys; a table on the plan is a button too
            if (
                !table ||
                (target.closest('[role="button"], button') && !target.closest('[data-table]'))
            ) {
                return;
            }

            const arrows: Record<string, [number, number]> = {
                ArrowLeft: [-1, 0],
                ArrowRight: [1, 0],
                ArrowUp: [0, -1],
                ArrowDown: [0, 1],
            };

            if (arrows[event.key]) {
                event.preventDefault();
                const [dx, dy] = arrows[event.key];
                const step = event.shiftKey ? NUDGE_STEP_LARGE : NUDGE_STEP;
                const { room } = planRef.current;

                // A run of presses is one change to undo
                const now = Date.now();
                const record = now - nudgedAt.current > NUDGE_UNDO_MS;
                nudgedAt.current = now;

                updateTableRef.current(
                    table.key,
                    {
                        x: Math.min(Math.max(table.x + dx * step, 0), room.width),
                        y: Math.min(Math.max(table.y + dy * step, 0), room.height),
                    },
                    record,
                );

                return;
            }

            if (event.key === 'Delete' || event.key === 'Backspace') {
                event.preventDefault();
                deleteTableRef.current(table.key);
            }

            if (event.key === 'r' || event.key === 'R') {
                updateTableRef.current(table.key, {
                    rotation: (table.rotation + (event.shiftKey ? 345 : 15)) % 360,
                });
            }
        };

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, [selectedKey, undo]);

    const rows: SeatedRow[] = selected
        ? plan.assignments
              .map((assignment, position) => ({ assignment, position }))
              .filter(({ assignment }) => assignment.table_key === selected.key)
              .flatMap(({ assignment, position }) => {
                  const guest = guestById.get(assignment.guest_id);

                  return guest
                      ? [{ index: position, guest, seats: seated.effective[position] }]
                      : [];
              })
        : [];

    const setRoom = (dimension: keyof SeatingRoom, meters: number) =>
        change(
            (current) => ({
                ...current,
                room: {
                    ...current.room,
                    [dimension]: Math.round(Math.min(100, Math.max(5, meters || 5)) * 100),
                },
            }),
            false,
        );

    return (
        <>
            <div
                className={cn(
                    'flex flex-col gap-4 p-4',
                    className ?? 'lg:h-[calc(100svh-5.5rem)]',
                )}
            >
                {children}
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <Heading title="Croquis de mesas" description={title} />
                    <div className="flex flex-wrap items-center gap-2">
                        <PageHelp topic="seating" />
                        {saveUrl && <SaveIndicator status={status} onRetry={save} />}
                        <ToggleGroup
                            type="single"
                            variant="outline"
                            value={mode}
                            onValueChange={(value) =>
                                value && setMode(value as SeatingMode)
                            }
                            aria-label="Contar lugares"
                        >
                            <ToggleGroupItem
                                value="rsvp"
                                className="px-3"
                                title="Los confirmados de quien ya respondió; de los demás, los lugares de su invitación"
                            >
                                Según respuestas
                            </ToggleGroupItem>
                            <ToggleGroupItem
                                value="invited"
                                className="px-3"
                                title="Siempre los lugares de cada invitación"
                            >
                                Según invitación
                            </ToggleGroupItem>
                        </ToggleGroup>
                        <div className="flex">
                            <Button
                                onClick={arrange}
                                disabled={seatedTables.length === 0}
                                className="rounded-r-none"
                            >
                                <SparklesIcon />
                                Acomodar automáticamente
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        size="icon"
                                        className="border-primary-foreground/20 rounded-l-none border-l"
                                        aria-label="Opciones del acomodo"
                                    >
                                        <ChevronDownIcon />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-72">
                                    <DropdownMenuLabel>Al acomodar</DropdownMenuLabel>
                                    <DropdownMenuCheckboxItem
                                        checked={arrangeOptions.keepGroups}
                                        onCheckedChange={(checked) =>
                                            changeArrangeOptions({ keepGroups: checked })
                                        }
                                        onSelect={(event) => event.preventDefault()}
                                    >
                                        Juntar a cada grupo en las mismas mesas
                                    </DropdownMenuCheckboxItem>
                                    <DropdownMenuCheckboxItem
                                        checked={arrangeOptions.splitLarge}
                                        onCheckedChange={(checked) =>
                                            changeArrangeOptions({ splitLarge: checked })
                                        }
                                        onSelect={(event) => event.preventDefault()}
                                    >
                                        Dividir familias que no caben en una mesa
                                    </DropdownMenuCheckboxItem>
                                    <DropdownMenuSeparator />
                                    <p className="text-muted-foreground px-2 py-1.5 text-xs">
                                        La mesa de honor y las mesas reservadas
                                        (se marcan al seleccionarlas) se quedan
                                        como están.
                                    </p>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                        <Button variant="outline" onClick={undo}>
                            <Undo2Icon />
                            Deshacer
                        </Button>
                        {printUrls && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        disabled={status === 'pending' || status === 'saving'}
                                        title={
                                            status === 'saved'
                                                ? undefined
                                                : 'Se puede imprimir en cuanto se guarden los cambios'
                                        }
                                    >
                                        <PrinterIcon />
                                        Imprimir
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem asChild>
                                        <a
                                            href={printUrls.chart(mode)}
                                            target="_blank"
                                            rel="noopener"
                                        >
                                            Croquis y lista por mesa
                                        </a>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <a
                                            href={printUrls.board(mode)}
                                            target="_blank"
                                            rel="noopener"
                                        >
                                            Tablero «Encuentra tu mesa»
                                        </a>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </div>

                <dl className="flex flex-wrap gap-2 text-sm">
                    <Figure label="mesas" value={seatedTables.length} />
                    <Figure label="lugares" value={capacity} />
                    <Figure label="sentados" value={taken} />
                    <Figure label="sin mesa" value={withoutTable} warn={withoutTable > 0} />
                    <Figure label="llenas" value={fullTables} />
                    {overTables > 0 && (
                        <Figure label="con sobrecupo" value={overTables} warn />
                    )}
                </dl>

                <div className="border-sidebar-border/70 dark:border-sidebar-border grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border lg:grid-cols-[7.5rem_minmax(0,1fr)_22rem]">
                    <div className="border-b p-2 lg:overflow-y-auto lg:border-r lg:border-b-0">
                        <ShapeRail shapes={seating.shapes} onAdd={addTable} />
                    </div>

                    <div className="bg-muted/30 relative h-[60svh] min-h-[380px] lg:h-auto">
                        <SeatingCanvas
                            room={plan.room}
                            tables={plan.tables}
                            owners={owners}
                            occupied={seated.occupied}
                            selectedKey={selectedKey}
                            dropKey={dropKey}
                            highlightGuestId={hoverId}
                            picking={pickedId !== null}
                            onSelect={(key) => {
                                setSelectedKey(key);

                                if (key === null) {
                                    setPickedId(null);
                                }
                            }}
                            onTableTap={(key) =>
                                pickedId !== null && seatGuest(pickedId, key)
                            }
                            onMoveStart={remember}
                            onMove={(key, x, y) => updateTable(key, { x, y }, false)}
                            onMoveEnd={() => undefined}
                            viewCenterRef={viewCenter}
                        />
                        <p className="bg-background/90 text-muted-foreground pointer-events-none absolute top-3 left-3 max-w-[calc(100%-1.5rem)] rounded-full border px-3 py-1 text-xs">
                            {pickedId !== null
                                ? `Toca una mesa para sentar a ${guestById.get(pickedId)?.name ?? ''} · Esc para cancelar`
                                : 'Arrastra invitados a las mesas y las mesas para moverlas'}
                        </p>
                        <ul className="bg-background/90 text-muted-foreground pointer-events-none absolute bottom-3 left-3 hidden max-w-[calc(100%-16rem)] flex-wrap gap-x-3 gap-y-1 rounded-md border px-3 py-1.5 text-xs sm:flex">
                            {legendGroups.map((group) => (
                                <li key={group ?? ''} className="flex items-center gap-1.5">
                                    <span
                                        className="size-2.5 rounded-sm"
                                        style={{ background: colorOf(group) }}
                                    />
                                    {group ?? 'Sin grupo'}
                                </li>
                            ))}
                            {mode === 'rsvp' && <li>Tenue: sin respuesta</li>}
                            <li>Contorno: silla libre</li>
                            {plan.tables.some((table) => table.options.reserved) && (
                                <li>Punteada: mesa reservada</li>
                            )}
                        </ul>
                    </div>

                    <aside className="flex min-h-0 flex-col border-t lg:overflow-y-auto lg:border-t-0 lg:border-l">
                        {selected ? (
                            <TableInspector
                                key={selected.key}
                                table={selected}
                                shapes={seating.shapes}
                                occupied={seated.occupied[selected.key] ?? 0}
                                rows={rows}
                                colorOf={colorOf}
                                onEditStart={remember}
                                onChange={(changes, record) =>
                                    updateTable(selected.key, changes, record)
                                }
                                onSeats={changeSeats}
                                onRemove={(position) =>
                                    change((current) => ({
                                        ...current,
                                        assignments: current.assignments.filter(
                                            (_, index) => index !== position,
                                        ),
                                    }))
                                }
                                onDuplicate={() => duplicateTable(selected.key)}
                                onDelete={() => deleteTable(selected.key)}
                                onClose={() => setSelectedKey(null)}
                            />
                        ) : (
                            <section className="space-y-3 border-b p-4">
                                <h2 className="font-medium">Salón</h2>
                                <p className="text-muted-foreground text-sm">
                                    Agrega mesas desde la barra y selecciona una
                                    para cambiar su forma, sus sillas y quién se
                                    sienta ahí.
                                </p>
                                <p className="text-muted-foreground text-xs">
                                    Con el teclado: Tab llega a cada mesa, las
                                    flechas la mueven (con Mayús, de metro en
                                    metro), R la gira y Supr la borra.
                                </p>
                                <div className="grid grid-cols-2 gap-3">
                                    {(['width', 'height'] as const).map((dimension) => (
                                        <div key={dimension} className="grid gap-2">
                                            <Label htmlFor={`room-${dimension}`}>
                                                {dimension === 'width' ? 'Ancho (m)' : 'Largo (m)'}
                                            </Label>
                                            <Input
                                                id={`room-${dimension}`}
                                                type="number"
                                                min={5}
                                                max={100}
                                                step={1}
                                                value={plan.room[dimension] / 100}
                                                onFocus={remember}
                                                onChange={(event) =>
                                                    setRoom(dimension, Number(event.target.value))
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                        <GuestPanel
                            guests={guests}
                            mode={mode}
                            remaining={seated.remaining}
                            tablesByGuest={tablesByGuest}
                            pickedId={pickedId}
                            groups={seating.groups}
                            colorOf={colorOf}
                            onGuestPointerDown={onGuestPointerDown}
                            onGuestActivate={(guestId) =>
                                selected && hasSeats(selected.shape)
                                    ? seatGuest(guestId, selected.key)
                                    : setPickedId(guestId)
                            }
                            onHover={setHoverId}
                        />
                    </aside>
                </div>
            </div>

            <Dialog open={conflict !== null}>
                <DialogContent
                    // Only the two choices close it
                    className="[&>button:last-child]:hidden"
                    onEscapeKeyDown={(event) => event.preventDefault()} onPointerDownOutside={(event) => event.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle>Alguien más cambió el croquis</DialogTitle>
                        <DialogDescription>
                            Desde que abriste esta página se guardaron otros cambios, por ejemplo de otra persona del
                            panel o de una importación de invitados. Puedes cargar el croquis como está guardado, sin
                            tus cambios de esta pestaña, o guardar el tuyo encima.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={keepMine}>
                            Guardar el mío encima
                        </Button>
                        <Button onClick={loadTheirs}>Cargar el guardado</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

function Figure({
    label,
    value,
    warn = false,
}: {
    label: string;
    value: number;
    warn?: boolean;
}) {
    return (
        <div className="text-muted-foreground flex items-baseline gap-1 rounded-md border px-2.5 py-1">
            <dd
                className={
                    warn
                        ? 'text-destructive font-semibold tabular-nums'
                        : 'text-foreground font-semibold tabular-nums'
                }
            >
                {value}
            </dd>
            <dt>{label}</dt>
        </div>
    );
}

function SaveIndicator({
    status,
    onRetry,
}: {
    status: SaveStatus;
    onRetry: () => void;
}) {
    if (status === 'error') {
        return (
            <Button variant="ghost" size="sm" className="text-destructive" onClick={onRetry}>
                <CloudOffIcon />
                Sin guardar · reintentar
            </Button>
        );
    }

    if (status === 'conflict') {
        return (
            <span className="text-destructive flex items-center gap-1.5 text-sm" role="status">
                <CloudOffIcon className="size-4" />
                Sin guardar
            </span>
        );
    }

    return (
        <span className="text-muted-foreground flex items-center gap-1.5 text-sm" role="status">
            {status === 'saved' ? (
                <>
                    <CheckIcon className="size-4" />
                    Guardado
                </>
            ) : (
                <>
                    <LoaderIcon className="size-4 animate-spin" />
                    Guardando…
                </>
            )}
        </span>
    );
}
