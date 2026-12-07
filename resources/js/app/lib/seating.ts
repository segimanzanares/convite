import type {
    SeatingAssignment,
    SeatingChart,
    SeatingGuest,
    SeatingRoom,
    SeatingTable,
    TableShape,
} from '@/types';

/** How the panel names each shape, and the usual seats it gives on the tool rail. */
export const tableShapes: Record<TableShape, { label: string; hint: string }> =
    {
        round: { label: 'Redonda', hint: '8–10 personas' },
        square: { label: 'Cuadrada', hint: '8–12 personas' },
        rectangular: { label: 'Rectangular', hint: 'Hasta 30' },
        imperial: { label: 'Imperial', hint: 'Hasta 70' },
        u_shape: { label: 'Herradura', hint: 'Hasta 50' },
        dance_floor: { label: 'Pista', hint: 'Baile' },
        stage: { label: 'Escenario', hint: 'Música, DJ' },
    };

/** Size of the parts of the venue without chairs when they are added, in centimetres. */
export const fixtureSizes: Partial<
    Record<TableShape, { width: number; height: number }>
> = {
    dance_floor: { width: 520, height: 400 },
    stage: { width: 600, height: 160 },
};

/** Space each chair takes along a table's edge, and how far its centre sits from that edge, in centimetres. */
const SEAT_PITCH = 62;
const SEAT_OFFSET = 34;
/** Round tables leave a little more room per chair. */
const ROUND_SEAT_PITCH = 72;

export type Seat = {
    x: number;
    y: number;
    /** Direction from the table to the chair, in degrees (0 points right, 90 down). */
    angle: number;
};

export type TableBody =
    | { kind: 'circle'; r: number }
    | { kind: 'rect'; x: number; y: number; width: number; height: number }
    | { kind: 'path'; d: string };

export type TableGeometry = {
    body: TableBody;
    seats: Seat[];
    /** Half the width and height it takes with its chairs, before rotating. */
    extent: { width: number; height: number };
};

/** Positions spread evenly between a and b. */
function along(count: number, a: number, b: number): number[] {
    return Array.from(
        { length: count },
        (_, index) => a + ((b - a) * (index + 0.5)) / count,
    );
}

/**
 * Where a table's body and each of its chairs go, around its centre and before rotating it. Chairs are never
 * stored: they follow from the shape and the capacity, as on the prototype the team approved.
 */
export function tableGeometry(
    table: Pick<SeatingTable, 'shape' | 'capacity' | 'options'>,
): TableGeometry {
    const count = table.capacity;
    const options = table.options ?? {};
    const seats: Seat[] = [];
    let body: TableBody;

    const side = (
        n: number,
        a: number,
        b: number,
        fixed: number,
        vertical: boolean,
        angle: number,
    ) =>
        along(n, a, b).forEach((position) =>
            seats.push(
                vertical
                    ? { x: fixed, y: position, angle }
                    : { x: position, y: fixed, angle },
            ),
        );

    switch (table.shape) {
        case 'round': {
            const ring = Math.max(
                (count * ROUND_SEAT_PITCH) / (2 * Math.PI),
                92,
            );

            for (let index = 0; index < count; index++) {
                const angle = -90 + (index * 360) / count;
                const radians = (angle * Math.PI) / 180;
                seats.push({
                    x: Math.cos(radians) * ring,
                    y: Math.sin(radians) * ring,
                    angle,
                });
            }

            body = { kind: 'circle', r: ring - 40 };
            break;
        }

        case 'square': {
            // Top, right, bottom, left; the leftover chairs go to opposite sides first
            const perSide = [0, 0, 0, 0].map(() => Math.floor(count / 4));
            [0, 2, 1, 3]
                .slice(0, count % 4)
                .forEach((index) => perSide[index]++);
            const size = Math.max(110, Math.max(...perSide) * SEAT_PITCH + 30);
            const half = size / 2;

            side(perSide[0], -half, half, -half - SEAT_OFFSET, false, -90);
            side(perSide[1], -half, half, half + SEAT_OFFSET, true, 0);
            side(perSide[2], half, -half, half + SEAT_OFFSET, false, 90);
            side(perSide[3], half, -half, -half - SEAT_OFFSET, true, 180);
            body = { kind: 'rect', x: -half, y: -half, width: size, height: size };
            break;
        }

        case 'rectangular':
        case 'imperial': {
            const imperial = table.shape === 'imperial';
            let top: number;
            let bottom: number;
            let ends: number;
            let depth: number;

            if (options.one_sided) {
                top = count;
                bottom = 0;
                ends = 0;
                depth = 80;
            } else {
                ends = imperial
                    ? count >= 8
                        ? 2
                        : 1
                    : count >= 12
                      ? 2
                      : count >= 6
                        ? 1
                        : 0;
                const rest = count - 2 * ends;
                top = Math.ceil(rest / 2);
                bottom = rest - top;
                depth = ends === 2 ? 132 : imperial ? 110 : 96;
            }

            const length = Math.max(120, top * SEAT_PITCH + 30);
            const x = length / 2;
            const y = depth / 2;

            side(top, -x, x, -y - SEAT_OFFSET, false, -90);
            side(bottom, x, -x, y + SEAT_OFFSET, false, 90);
            side(ends, y, -y, -x - SEAT_OFFSET, true, 180);
            side(ends, -y, y, x + SEAT_OFFSET, true, 0);
            body = { kind: 'rect', x: -x, y: -y, width: length, height: depth };
            break;
        }

        case 'u_shape': {
            const inner = options.inner_seats !== false;
            const capacityOf = (k: number) =>
                3 * k + (inner ? 2 * Math.max(k - 2, 0) : 0);
            let k = 2;

            while (capacityOf(k) < count) {
                k++;
            }

            const perSide: Record<string, number> = {
                top: k,
                outerLeft: k,
                outerRight: k,
                innerLeft: inner ? Math.max(k - 2, 0) : 0,
                innerRight: inner ? Math.max(k - 2, 0) : 0,
            };
            const order = [
                'innerLeft',
                'innerRight',
                'top',
                'outerLeft',
                'outerRight',
            ];

            for (let extra = capacityOf(k) - count, i = 0; extra > 0; i++) {
                const key = order[i % order.length];

                if (perSide[key] > 0) {
                    perSide[key]--;
                    extra--;
                }
            }

            const arm = 70;
            const gap = inner ? 230 : 150;
            const width = Math.max(k * SEAT_PITCH + 20, 2 * arm + gap);
            const height = k * SEAT_PITCH + arm + 30;
            const x0 = -width / 2;
            const y0 = -height / 2;

            side(perSide.top, x0, -x0, y0 - SEAT_OFFSET, false, -90);
            side(perSide.outerLeft, y0 + arm + 10, -y0, x0 - SEAT_OFFSET, true, 180);
            side(perSide.outerRight, y0 + arm + 10, -y0, -x0 + SEAT_OFFSET, true, 0);
            side(perSide.innerLeft, y0 + arm + 40, -y0, x0 + arm + SEAT_OFFSET, true, 0);
            side(perSide.innerRight, y0 + arm + 40, -y0, -x0 - arm - SEAT_OFFSET, true, 180);
            body = {
                kind: 'path',
                d: `M${x0} ${y0}H${-x0}V${-y0}H${-x0 - arm}V${y0 + arm}H${x0 + arm}V${-y0}H${x0}Z`,
            };
            break;
        }

        default: {
            const size = fixtureSizes[table.shape] ?? { width: 400, height: 300 };
            const width = options.width ?? size.width;
            const height = options.height ?? size.height;

            return {
                body: { kind: 'rect', x: -width / 2, y: -height / 2, width, height },
                seats,
                extent: { width: width / 2, height: height / 2 },
            };
        }
    }

    const extent = seats.reduce(
        (current, seat) => ({
            width: Math.max(current.width, Math.abs(seat.x) + 24),
            height: Math.max(current.height, Math.abs(seat.y) + 24),
        }),
        { width: 0, height: 0 },
    );

    return { body, seats, extent };
}

export function hasSeats(shape: TableShape): boolean {
    return shape !== 'dance_floor' && shape !== 'stage';
}

/** How a table is named on the plan: "Mesa 4" for a number, the label itself otherwise ("Novios"). */
export function tableName(label: string): string {
    return /^\d+$/.test(label) ? `Mesa ${label}` : label;
}

/** The number the next table gets: one more than the highest numbered table. */
export function nextTableNumber(tables: SeatingTable[]): string {
    const numbers = tables
        .map((table) => (/^\d+$/.test(table.label) ? Number(table.label) : 0))
        .concat(0);

    return String(Math.max(...numbers) + 1);
}

/** Count seats as the RSVPs say (the confirmed ones once a guest answered) or as the invitations say. */
export type SeatingMode = 'rsvp' | 'invited';

/** The seats a guest needs: those of their invitation, or, counting by RSVPs, the ones they confirmed. */
export function seatsNeeded(guest: SeatingGuest, mode: SeatingMode): number {
    if (mode === 'rsvp' && guest.rsvp) {
        return guest.rsvp.attending ? guest.rsvp.seats_confirmed : 0;
    }

    return guest.seats;
}

export type Occupancy = {
    /** The seats each assignment takes now, by its index: none of a guest who will not come. */
    effective: number[];
    /** Seats taken at each table, by key. */
    occupied: Record<string, number>;
    /** Seats each guest still needs, by id. */
    remaining: Record<number, number>;
};

/** Who takes how many seats where, counting each guest only up to the seats they need. */
export function occupancy(
    assignments: SeatingAssignment[],
    guests: SeatingGuest[],
    mode: SeatingMode,
): Occupancy {
    const remaining: Record<number, number> = {};
    const occupied: Record<string, number> = {};

    guests.forEach((guest) => {
        remaining[guest.id] = seatsNeeded(guest, mode);
    });

    const effective = assignments.map((assignment) => {
        const seats = Math.min(
            assignment.seats,
            Math.max(remaining[assignment.guest_id] ?? 0, 0),
        );
        remaining[assignment.guest_id] = (remaining[assignment.guest_id] ?? 0) - seats;
        occupied[assignment.table_key] =
            (occupied[assignment.table_key] ?? 0) + seats;

        return seats;
    });

    return { effective, occupied, remaining };
}

/**
 * The assignments as the server takes them: no guest above the seats of their invitation, whatever the mode, and no
 * empty ones.
 */
export function normalizeAssignments(
    assignments: SeatingAssignment[],
    guests: SeatingGuest[],
): SeatingAssignment[] {
    return occupancy(assignments, guests, 'invited')
        .effective.map((seats, index) => ({ ...assignments[index], seats }))
        .filter((assignment) => assignment.seats > 0);
}

/** How the automatic arrangement seats the guests still without a table. */
export type ArrangeOptions = {
    /** Seat each guest at a table where people of their group already sit, when one has room. */
    keepGroups: boolean;
    /** Split a family that fits at no table whole across the tables with most room, instead of leaving it out. */
    splitLarge: boolean;
};

export const defaultArrangeOptions: ArrangeOptions = {
    keepGroups: true,
    splitLarge: false,
};

/** Whether the automatic arrangement leaves the table alone: one with chairs on one side only (the couple's), or one the user reserved. */
export function isKeptOutOfArranging(table: SeatingTable): boolean {
    return table.options.one_sided === true || table.options.reserved === true;
}

/**
 * Seat everyone who still needs a table, group by group and the largest families first. Each one goes to a table
 * where people of their group already sit, if one has room (unless `keepGroups` is off), and otherwise to the table
 * that leaves the fewest seats free after it (so large tables stay for large families). Tables with chairs on one side
 * only (the couple's) and reserved ones are left alone. A guest who fits at no table whole is left out too, or, with
 * `splitLarge`, split across the tables with most room (their group's first) when together they have enough.
 */
export function autoArrange(
    tables: SeatingTable[],
    assignments: SeatingAssignment[],
    guests: SeatingGuest[],
    mode: SeatingMode,
    options: ArrangeOptions = defaultArrangeOptions,
): { assignments: SeatingAssignment[]; placed: number; skipped: number } {
    const next = assignments.map((assignment) => ({ ...assignment }));
    const candidates = tables.filter(
        (table) => hasSeats(table.shape) && !isKeptOutOfArranging(table),
    );
    const start = occupancy(next, guests, mode);
    const waiting = guests
        .filter((guest) => start.remaining[guest.id] > 0)
        .sort(
            (a, b) =>
                (a.group ?? '\uffff').localeCompare(b.group ?? '\uffff', 'es') ||
                start.remaining[b.id] - start.remaining[a.id] ||
                a.name.localeCompare(b.name, 'es'),
        );
    const groupOf = new Map(guests.map((guest) => [guest.id, guest.group]));
    let placed = 0;
    let skipped = 0;

    const seat = (guestId: number, tableKey: string, seats: number) => {
        const existing = next.find(
            (assignment) =>
                assignment.guest_id === guestId && assignment.table_key === tableKey,
        );

        if (existing) {
            existing.seats += seats;
        } else {
            next.push({ guest_id: guestId, table_key: tableKey, seats });
        }
    };

    for (const guest of waiting) {
        const now = occupancy(next, guests, mode);
        const needed = now.remaining[guest.id];
        const free = (table: SeatingTable) =>
            table.capacity - (now.occupied[table.key] ?? 0);
        // 0 when people of the guest's group already sit at the table
        const apart = (table: SeatingTable) =>
            options.keepGroups &&
            guest.group !== null &&
            next.some(
                (assignment, position) =>
                    assignment.table_key === table.key &&
                    now.effective[position] > 0 &&
                    groupOf.get(assignment.guest_id) === guest.group,
            )
                ? 0
                : 1;
        const best = candidates
            .filter((table) => free(table) >= needed)
            .sort((a, b) => apart(a) - apart(b) || free(a) - free(b))[0];

        if (best) {
            seat(guest.id, best.key, needed);
            placed++;
            continue;
        }

        const roomy = candidates
            .filter((table) => free(table) > 0)
            .sort((a, b) => apart(a) - apart(b) || free(b) - free(a));
        const room = roomy.reduce((sum, table) => sum + free(table), 0);

        if (!options.splitLarge || room < needed) {
            skipped++;
            continue;
        }

        let left = needed;

        for (const table of roomy) {
            const seats = Math.min(left, free(table));
            seat(guest.id, table.key, seats);
            left -= seats;

            if (left === 0) {
                break;
            }
        }

        placed++;
    }

    return { assignments: next, placed, skipped };
}

/** Colours that tell the groups apart on the plan, readable in light and dark mode. */
const GROUP_COLORS = [
    '#d6336c',
    '#1c7ed6',
    '#e07b00',
    '#0c8599',
    '#7048e8',
    '#2f9e44',
    '#c2255c',
    '#1098ad',
    '#e8590c',
    '#5f3dc4',
];

/** Chairs of guests without a group. */
export const UNGROUPED_COLOR = '#868e96';

/**
 * The colour of each group, in the order the chart lists them (those of the kind of event first), so a group keeps
 * its colour while guests come and go.
 */
export function groupColors(groups: string[]): (group: string | null) => string {
    const colors = new Map(
        groups.map((group, index) => [
            group,
            GROUP_COLORS[index % GROUP_COLORS.length],
        ]),
    );

    return (group) =>
        group === null ? UNGROUPED_COLOR : (colors.get(group) ?? UNGROUPED_COLOR);
}

/** The chart as the page edits it: tables keyed by their id as a string, or a made-up key until they are saved. */
export type SeatingLayout = {
    room: SeatingRoom;
    tables: SeatingTable[];
    assignments: SeatingAssignment[];
};

export function layoutFromChart(chart: SeatingChart): SeatingLayout {
    return {
        room: chart.room,
        tables: chart.tables.map(({ id, ...table }) => ({
            ...table,
            key: String(id),
            options: table.options ?? {},
        })),
        assignments: chart.assignments.map((assignment) => ({
            guest_id: assignment.guest_id,
            table_key: String(assignment.table_id),
            seats: assignment.seats,
        })),
    };
}

/** Who sits in each chair of a table, in order: a colour and whether it is faded (a guest who has not answered). */
export type ChairOwner = { guestId: number; color: string; faded: boolean };

/** A guest at a table, with the seats they take there. */
export type SeatedGuest = { guest: SeatingGuest; seats: number };

export type SeatingPlacement = Occupancy & {
    /** Who sits in each chair, by table key. */
    owners: Record<string, ChairOwner[]>;
    /** The guests at each table, in the order they were seated, by table key. */
    seated: Record<string, SeatedGuest[]>;
    /** The keys of the tables each guest sits at, by guest id. */
    tablesOf: Record<number, string[]>;
};

/**
 * Where everyone sits, counting seats as `mode` says: the chairs of each table coloured by group, the guests at each
 * table and the tables of each guest. Guests who take no seat (they will not come) are left out.
 */
export function placement(
    layout: SeatingLayout,
    guests: SeatingGuest[],
    mode: SeatingMode,
    colorOf: (group: string | null) => string,
): SeatingPlacement {
    const counted = occupancy(layout.assignments, guests, mode);
    const guestById = new Map(guests.map((guest) => [guest.id, guest]));
    const tableKeys = new Set(layout.tables.map((table) => table.key));
    const owners: Record<string, ChairOwner[]> = {};
    const seated: Record<string, SeatedGuest[]> = {};
    const tablesOf: Record<number, string[]> = {};

    layout.assignments.forEach((assignment, position) => {
        const seats = counted.effective[position];
        const guest = guestById.get(assignment.guest_id);

        if (!guest || !tableKeys.has(assignment.table_key) || seats === 0) {
            return;
        }

        const chairs = (owners[assignment.table_key] ??= []);

        for (let seat = 0; seat < seats; seat++) {
            chairs.push({
                guestId: guest.id,
                color: colorOf(guest.group),
                faded: mode === 'rsvp' && guest.rsvp === null,
            });
        }

        (seated[assignment.table_key] ??= []).push({ guest, seats });
        (tablesOf[guest.id] ??= []).push(assignment.table_key);
    });

    return { ...counted, owners, seated, tablesOf };
}

/** "Mesa 4", or "Mesas 4 y 5" for a group split across tables; labels that are not numbers stay as they are. */
export function tablesName(labels: string[]): string {
    if (labels.length <= 1) {
        return labels.length ? tableName(labels[0]) : '';
    }

    const list = (items: string[]) =>
        `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;

    return labels.every((label) => /^\d+$/.test(label))
        ? `Mesas ${list(labels)}`
        : list(labels.map(tableName));
}
