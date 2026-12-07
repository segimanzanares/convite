import type { ReactNode } from 'react';
import type { ChairOwner, Seat, TableBody } from '@/lib/seating';
import { hasSeats, tableGeometry, tableName } from '@/lib/seating';
import { cn } from '@/lib/utils';
import type { SeatingRoom, SeatingTable } from '@/types';

/**
 * How a table stands out on the plan: as usual, as the one being looked for (the door's map) or in the background
 * while another one is.
 */
export type TableTone = 'default' | 'highlight' | 'muted';

/**
 * The drawing of the venue, shared by the panel's editor, its printable chart and the door's map: the patterns its
 * floor uses, its walls on a one-metre grid and its size below them. Tables go in `children`, in plan centimetres.
 */
export function RoomDrawing({
    room,
    children,
    caption = true,
}: {
    room: SeatingRoom;
    children: ReactNode;
    caption?: boolean;
}) {
    return (
        <>
            <defs>
                <pattern
                    id="seating-grid"
                    width="100"
                    height="100"
                    patternUnits="userSpaceOnUse"
                >
                    <path
                        d="M100 0H0V100"
                        fill="none"
                        className="stroke-border"
                        strokeWidth="2"
                    />
                </pattern>
                <pattern
                    id="seating-floor"
                    width="100"
                    height="100"
                    patternUnits="userSpaceOnUse"
                >
                    <rect width="100" height="100" className="fill-muted" />
                    <rect width="50" height="50" className="fill-primary/15" />
                    <rect
                        x="50"
                        y="50"
                        width="50"
                        height="50"
                        className="fill-primary/15"
                    />
                </pattern>
            </defs>

            <rect
                width={room.width}
                height={room.height}
                className="fill-background"
            />
            <rect
                width={room.width}
                height={room.height}
                fill="url(#seating-grid)"
            />
            <rect
                width={room.width}
                height={room.height}
                fill="none"
                className="stroke-primary"
                strokeWidth="10"
            />
            {caption && (
                <text
                    x={room.width}
                    y={room.height + 50}
                    textAnchor="end"
                    className="fill-muted-foreground text-[26px]"
                >
                    {formatMeters(room.width)} × {formatMeters(room.height)} m ·
                    cuadrícula de 1 m
                </text>
            )}

            {children}
        </>
    );
}

/**
 * The whole venue fitted in its box, without interaction: the printable chart and the door's map. Pass `owners` and
 * `occupied` to colour the chairs and count them, or `highlight` to point out some tables and fade the rest.
 */
export function SeatingPlan({
    room,
    tables,
    owners,
    occupied,
    highlight,
    caption = true,
    crop = false,
    className,
    label = 'Croquis del salón',
}: {
    room: SeatingRoom;
    tables: SeatingTable[];
    owners?: Record<string, ChairOwner[]>;
    occupied?: Record<string, number>;
    highlight?: string[];
    caption?: boolean;
    /** Show only the part of the venue the tables take, so they read larger on a small screen. */
    crop?: boolean;
    className?: string;
    label?: string;
}) {
    const margin = 60;
    const bottom = caption ? 90 : margin;
    const box =
        crop && tables.length > 0
            ? tablesBox(tables)
            : {
                  x: -margin,
                  y: -margin,
                  width: room.width + margin * 2,
                  height: room.height + margin + bottom,
              };

    return (
        <svg
            className={className}
            viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
            role="img"
            aria-label={label}
        >
            <RoomDrawing room={room} caption={caption}>
                {tables.map((table) => (
                    <TableDrawing
                        key={table.key}
                        table={table}
                        owners={owners?.[table.key] ?? []}
                        occupied={occupied?.[table.key]}
                        tone={
                            highlight === undefined
                                ? 'default'
                                : highlight.includes(table.key)
                                  ? 'highlight'
                                  : 'muted'
                        }
                    />
                ))}
            </RoomDrawing>
        </svg>
    );
}

/** The smallest area around every table with its chairs, rotated, plus some floor; never under four metres a side. */
function tablesBox(tables: SeatingTable[]) {
    const padding = 80;
    const minimum = 400;
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;

    tables.forEach((table) => {
        const { extent } = tableGeometry(table);
        const angle = (table.rotation * Math.PI) / 180;
        const cos = Math.abs(Math.cos(angle));
        const sin = Math.abs(Math.sin(angle));
        const halfWidth = extent.width * cos + extent.height * sin;
        const halfHeight = extent.width * sin + extent.height * cos;

        left = Math.min(left, table.x - halfWidth);
        right = Math.max(right, table.x + halfWidth);
        top = Math.min(top, table.y - halfHeight);
        bottom = Math.max(bottom, table.y + halfHeight);
    });

    const width = Math.max(right - left + padding * 2, minimum);
    const height = Math.max(bottom - top + padding * 2, minimum);

    return {
        x: (left + right) / 2 - width / 2,
        y: (top + bottom) / 2 - height / 2,
        width,
        height,
    };
}

function formatMeters(centimetres: number): string {
    return (centimetres / 100).toLocaleString('es-MX', {
        maximumFractionDigits: 1,
    });
}

/**
 * A table with its chairs and its name, plus how many of its chairs are taken when `occupied` is given. The editor
 * passes the states it shows while editing.
 */
export function TableDrawing({
    table,
    owners,
    occupied,
    tone = 'default',
    selected = false,
    dropTarget = false,
    highlightGuestId = null,
    interactive = false,
    onFocus,
}: {
    table: SeatingTable;
    owners: ChairOwner[];
    occupied?: number;
    tone?: TableTone;
    selected?: boolean;
    dropTarget?: boolean;
    highlightGuestId?: number | null;
    /** The editor's tables are dragged around, and reached with Tab to move them with the arrows. */
    interactive?: boolean;
    onFocus?: () => void;
}) {
    const geometry = tableGeometry(table);
    const seated = hasSeats(table.shape);
    const counted = occupied ?? 0;
    const full = seated && counted > 0 && counted === table.capacity;
    const over = seated && counted > table.capacity;
    const isU = table.shape === 'u_shape';
    const highlighted = tone === 'highlight';

    const bodyClass = cn(
        'stroke-[2.5] stroke-foreground/70',
        table.shape === 'stage' ? 'fill-muted' : 'fill-card',
        full && 'stroke-emerald-600 stroke-[4] dark:stroke-emerald-400',
        over && 'stroke-destructive stroke-[5]',
        // Reserved from the automatic arrangement
        table.options.reserved && seated && '[stroke-dasharray:10_7]',
        selected && 'stroke-primary stroke-[6]',
        dropTarget && 'fill-primary/15 stroke-primary stroke-[7]',
        highlighted && 'fill-primary stroke-primary stroke-[6]',
    );

    return (
        <g
            data-table={interactive ? table.key : undefined}
            transform={`translate(${table.x} ${table.y})`}
            className={cn(interactive && 'cursor-move outline-none')}
            {...(interactive && {
                tabIndex: 0,
                role: 'button',
                'aria-label': seated
                    ? `${tableName(table.label)}, ${counted} de ${table.capacity} lugares`
                    : table.label,
                'aria-pressed': selected,
                onFocus,
            })}
            opacity={tone === 'muted' ? 0.45 : undefined}
        >
            <g transform={`rotate(${table.rotation})`}>
                {geometry.seats.map((seat, index) => (
                    <Chair
                        key={index}
                        seat={seat}
                        owner={owners[index]}
                        highlighted={
                            highlightGuestId !== null &&
                            owners[index]?.guestId === highlightGuestId
                        }
                        marked={highlighted}
                    />
                ))}
                <Body
                    body={geometry.body}
                    className={bodyClass}
                    floor={table.shape === 'dance_floor'}
                />
            </g>
            {seated ? (
                <>
                    <text
                        y={isU ? 30 : occupied === undefined ? 12 : -4}
                        textAnchor="middle"
                        className={cn(
                            'pointer-events-none text-[34px] font-semibold',
                            highlighted
                                ? 'fill-primary-foreground'
                                : 'fill-foreground',
                        )}
                    >
                        {tableName(table.label)}
                    </text>
                    {occupied !== undefined && (
                        <text
                            y={isU ? 62 : 26}
                            textAnchor="middle"
                            className={cn(
                                'pointer-events-none text-[26px] tabular-nums',
                                over
                                    ? 'fill-destructive font-semibold'
                                    : full
                                      ? 'fill-emerald-600 dark:fill-emerald-400'
                                      : 'fill-muted-foreground',
                            )}
                        >
                            {occupied}/{table.capacity}
                        </text>
                    )}
                </>
            ) : (
                <text
                    y={12}
                    textAnchor="middle"
                    className="fill-muted-foreground pointer-events-none text-[38px] font-semibold"
                >
                    {table.label}
                </text>
            )}
        </g>
    );
}

function Body({
    body,
    className,
    floor,
}: {
    body: TableBody;
    className: string;
    floor: boolean;
}) {
    const fill = floor ? { fill: 'url(#seating-floor)' } : {};

    if (body.kind === 'circle') {
        return <circle r={body.r} className={className} />;
    }

    if (body.kind === 'path') {
        return (
            <path d={body.d} strokeLinejoin="round" className={className} />
        );
    }

    return (
        <rect
            x={body.x}
            y={body.y}
            width={body.width}
            height={body.height}
            rx={floor ? 0 : 6}
            className={className}
            style={fill}
        />
    );
}

/** A chair seen from above, its back away from the table. */
function Chair({
    seat,
    owner,
    highlighted,
    marked,
}: {
    seat: Seat;
    owner: ChairOwner | undefined;
    highlighted: boolean;
    /** The chairs of a table being pointed out. */
    marked: boolean;
}) {
    const style = owner
        ? { fill: owner.color, fillOpacity: owner.faded ? 0.4 : 1 }
        : undefined;
    const className = cn(
        owner
            ? 'stroke-foreground/70 stroke-2'
            : marked
              ? 'fill-primary/25 stroke-primary stroke-2'
              : 'fill-card stroke-foreground/35 stroke-2',
        highlighted && 'stroke-foreground stroke-[5]',
    );

    return (
        <g
            transform={`translate(${seat.x.toFixed(1)} ${seat.y.toFixed(1)}) rotate(${seat.angle - 90})`}
        >
            <rect
                x="-18"
                y="-18"
                width="36"
                height="31"
                rx="7"
                className={className}
                style={style}
            />
            <rect
                x="-18"
                y="11"
                width="36"
                height="9"
                rx="4"
                className={className}
                style={style}
            />
        </g>
    );
}
