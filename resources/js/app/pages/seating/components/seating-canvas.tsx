import { MinusIcon, PlusIcon } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { Button } from '@/components/ui/button';
import type { Seat, TableBody } from '@/lib/seating';
import { hasSeats, tableGeometry, tableName } from '@/lib/seating';
import { cn } from '@/lib/utils';
import type { SeatingRoom, SeatingTable } from '@/types';

/** Who sits in each chair of a table, in order: a colour and whether it is faded (a guest who has not answered). */
export type ChairOwner = { guestId: number; color: string; faded: boolean };

type Props = {
    room: SeatingRoom;
    tables: SeatingTable[];
    owners: Record<string, ChairOwner[]>;
    occupied: Record<string, number>;
    selectedKey: string | null;
    /** The table a guest is being dragged over. */
    dropKey: string | null;
    highlightGuestId: number | null;
    /** A guest picked from the list waits for a table: tapping one seats them instead of selecting it. */
    picking: boolean;
    onSelect: (key: string | null) => void;
    onTableTap: (key: string) => void;
    onMoveStart: () => void;
    onMove: (key: string, x: number, y: number) => void;
    onMoveEnd: () => void;
    /** Filled with a function that tells the centre of what the plan shows, where new tables go. */
    viewCenterRef?: RefObject<(() => { x: number; y: number }) | null>;
};

type Drag =
    | {
          kind: 'table';
          key: string;
          startX: number;
          startY: number;
          originX: number;
          originY: number;
          moved: boolean;
      }
    | {
          kind: 'pan';
          startX: number;
          startY: number;
          originX: number;
          originY: number;
          moved: boolean;
      };

/** Tables snap to this step, in centimetres. */
const SNAP = 10;
const MIN_VIEW = 400;
const MAX_VIEW = 12000;

const snap = (value: number) => Math.round(value / SNAP) * SNAP;
const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

/**
 * The plan of the venue: its walls and a one-metre grid, and each table with its chairs, coloured by who sits in
 * them. Tables move by dragging them; dragging the floor pans, the wheel and the buttons zoom.
 */
export default function SeatingCanvas({
    room,
    tables,
    owners,
    occupied,
    selectedKey,
    dropKey,
    highlightGuestId,
    picking,
    onSelect,
    onTableTap,
    onMoveStart,
    onMove,
    onMoveEnd,
    viewCenterRef,
}: Props) {
    const svgRef = useRef<SVGSVGElement>(null);
    const drag = useRef<Drag | null>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });
    const [view, setView] = useState({ x: 0, y: 0, width: 3000 });
    const [panning, setPanning] = useState(false);
    // Until the user pans or zooms, the plan follows the size of its box
    const adjusted = useRef(false);

    const viewHeight = size.width ? (view.width * size.height) / size.width : view.width;
    const scale = size.width ? view.width / size.width : 1;

    useEffect(() => {
        if (viewCenterRef) {
            viewCenterRef.current = () => ({
                x: view.x + view.width / 2,
                y: view.y + viewHeight / 2,
            });
        }
    }, [viewCenterRef, view, viewHeight]);

    const fit = useCallback(() => {
        if (!size.width) {
            return;
        }

        const width = room.width + 240;
        const height = room.height + 260;
        const fittedWidth = Math.max(width, (height * size.width) / size.height);
        const fittedHeight = (fittedWidth * size.height) / size.width;

        setView({
            x: room.width / 2 - fittedWidth / 2,
            y: (room.height + 40) / 2 - fittedHeight / 2,
            width: fittedWidth,
        });
    }, [room.width, room.height, size.width, size.height]);

    useEffect(() => {
        const svg = svgRef.current;

        if (!svg) {
            return;
        }

        const observer = new ResizeObserver(([entry]) =>
            setSize({
                width: entry.contentRect.width,
                height: entry.contentRect.height,
            }),
        );
        observer.observe(svg);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!adjusted.current && size.width) {
            fit();
        }
    }, [fit, size.width]);

    const zoom = useCallback(
        (factor: number, centerX?: number, centerY?: number) => {
            adjusted.current = true;
            setView((current) => {
                const width = clamp(current.width * factor, MIN_VIEW, MAX_VIEW);
                const ratio = width / current.width;
                const height = size.width
                    ? (current.width * size.height) / size.width
                    : current.width;
                const cx = centerX ?? current.x + current.width / 2;
                const cy = centerY ?? current.y + height / 2;

                return {
                    x: cx - (cx - current.x) * ratio,
                    y: cy - (cy - current.y) * ratio,
                    width,
                };
            });
        },
        [size.width, size.height],
    );

    // React's wheel listener is passive, so the page would scroll too
    useEffect(() => {
        const svg = svgRef.current;

        if (!svg) {
            return;
        }

        const onWheel = (event: WheelEvent) => {
            event.preventDefault();
            const rect = svg.getBoundingClientRect();
            const ratio = view.width / rect.width;
            zoom(
                event.deltaY > 0 ? 1.12 : 1 / 1.12,
                view.x + (event.clientX - rect.left) * ratio,
                view.y + (event.clientY - rect.top) * ratio,
            );
        };

        svg.addEventListener('wheel', onWheel, { passive: false });

        return () => svg.removeEventListener('wheel', onWheel);
    }, [view, zoom]);

    const onPointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
        if (event.button !== 0) {
            return;
        }

        event.currentTarget.setPointerCapture(event.pointerId);
        const element = (event.target as Element).closest('[data-table]');

        if (element) {
            const key = element.getAttribute('data-table') as string;
            const table = tables.find((candidate) => candidate.key === key);

            if (!table) {
                return;
            }

            drag.current = {
                kind: 'table',
                key,
                startX: event.clientX,
                startY: event.clientY,
                originX: table.x,
                originY: table.y,
                moved: false,
            };

            if (!picking && selectedKey !== key) {
                onSelect(key);
            }
        } else {
            drag.current = {
                kind: 'pan',
                startX: event.clientX,
                startY: event.clientY,
                originX: view.x,
                originY: view.y,
                moved: false,
            };
        }
    };

    const onPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
        const current = drag.current;

        if (!current) {
            return;
        }

        const dx = event.clientX - current.startX;
        const dy = event.clientY - current.startY;

        if (!current.moved && Math.hypot(dx, dy) < 5) {
            return;
        }

        if (current.kind === 'pan') {
            current.moved = true;
            adjusted.current = true;
            setPanning(true);
            setView((previous) => ({
                ...previous,
                x: current.originX - dx * scale,
                y: current.originY - dy * scale,
            }));

            return;
        }

        if (!current.moved) {
            current.moved = true;
            onMoveStart();
        }

        onMove(
            current.key,
            clamp(snap(current.originX + dx * scale), 0, room.width),
            clamp(snap(current.originY + dy * scale), 0, room.height),
        );
    };

    const onPointerUp = () => {
        const current = drag.current;
        drag.current = null;
        setPanning(false);

        if (!current) {
            return;
        }

        if (current.moved) {
            if (current.kind === 'table') {
                onMoveEnd();
            }

            return;
        }

        if (current.kind === 'pan') {
            onSelect(null);
        } else if (picking) {
            onTableTap(current.key);
        }
    };

    return (
        <div className="relative h-full min-h-0 w-full overflow-hidden">
            <svg
                ref={svgRef}
                className={cn(
                    'absolute inset-0 size-full touch-none select-none',
                    panning ? 'cursor-grabbing' : 'cursor-grab',
                )}
                viewBox={`${view.x} ${view.y} ${view.width} ${viewHeight}`}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                role="img"
                aria-label="Croquis del salón"
            >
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
                <text
                    x={room.width}
                    y={room.height + 50}
                    textAnchor="end"
                    className="fill-muted-foreground text-[26px]"
                >
                    {formatMeters(room.width)} × {formatMeters(room.height)} m ·
                    cuadrícula de 1 m
                </text>

                {tables.map((table) => (
                    <TableShapeGroup
                        key={table.key}
                        table={table}
                        owners={owners[table.key] ?? []}
                        occupied={occupied[table.key] ?? 0}
                        selected={selectedKey === table.key}
                        dropTarget={dropKey === table.key}
                        highlightGuestId={highlightGuestId}
                    />
                ))}
            </svg>

            <div className="absolute right-3 bottom-3 flex gap-1">
                <Button
                    variant="outline"
                    size="icon"
                    className="bg-background"
                    onClick={() => zoom(1.25)}
                    aria-label="Alejar"
                >
                    <MinusIcon />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="bg-background"
                    onClick={() => zoom(1 / 1.25)}
                    aria-label="Acercar"
                >
                    <PlusIcon />
                </Button>
                <Button
                    variant="outline"
                    className="bg-background"
                    onClick={() => {
                        adjusted.current = false;
                        fit();
                    }}
                >
                    Ajustar
                </Button>
            </div>
        </div>
    );
}

function formatMeters(centimetres: number): string {
    return (centimetres / 100).toLocaleString('es-MX', {
        maximumFractionDigits: 1,
    });
}

function TableShapeGroup({
    table,
    owners,
    occupied,
    selected,
    dropTarget,
    highlightGuestId,
}: {
    table: SeatingTable;
    owners: ChairOwner[];
    occupied: number;
    selected: boolean;
    dropTarget: boolean;
    highlightGuestId: number | null;
}) {
    const geometry = tableGeometry(table);
    const seated = hasSeats(table.shape);
    const full = seated && occupied > 0 && occupied === table.capacity;
    const over = seated && occupied > table.capacity;
    const isU = table.shape === 'u_shape';

    const bodyClass = cn(
        'stroke-[2.5] stroke-foreground/70',
        table.shape === 'stage' ? 'fill-muted' : 'fill-card',
        full && 'stroke-emerald-600 stroke-[4] dark:stroke-emerald-400',
        over && 'stroke-destructive stroke-[5]',
        selected && 'stroke-primary stroke-[6]',
        dropTarget && 'fill-primary/15 stroke-primary stroke-[7]',
    );

    return (
        <g
            data-table={table.key}
            transform={`translate(${table.x} ${table.y})`}
            className="cursor-move"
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
                        y={isU ? 30 : -4}
                        textAnchor="middle"
                        className="fill-foreground pointer-events-none text-[34px] font-semibold"
                    >
                        {tableName(table.label)}
                    </text>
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
}: {
    seat: Seat;
    owner: ChairOwner | undefined;
    highlighted: boolean;
}) {
    const style = owner
        ? { fill: owner.color, fillOpacity: owner.faded ? 0.4 : 1 }
        : undefined;
    const className = cn(
        owner
            ? 'stroke-foreground/70 stroke-2'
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
