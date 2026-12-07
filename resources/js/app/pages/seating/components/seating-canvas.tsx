import { MinusIcon, PlusIcon } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { RoomDrawing, TableDrawing } from '@/components/seating-plan';
import { Button } from '@/components/ui/button';
import type { ChairOwner } from '@/lib/seating';
import { cn } from '@/lib/utils';
import type { SeatingRoom, SeatingTable } from '@/types';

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
                role="group"
                aria-label="Croquis del salón"
            >
                <RoomDrawing room={room}>
                    {tables.map((table) => (
                        <TableDrawing
                            key={table.key}
                            table={table}
                            owners={owners[table.key] ?? []}
                            occupied={occupied[table.key] ?? 0}
                            selected={selectedKey === table.key}
                            dropTarget={dropKey === table.key}
                            highlightGuestId={highlightGuestId}
                            interactive
                            onFocus={() =>
                                selectedKey !== table.key && onSelect(table.key)
                            }
                        />
                    ))}
                </RoomDrawing>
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
