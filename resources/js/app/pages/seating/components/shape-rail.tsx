import { tableGeometry, tableShapes } from '@/lib/seating';
import type { SeatingShapeLimits, TableShape } from '@/types';

/** The shapes that can be added to the plan, each drawn with its usual chairs. */
export default function ShapeRail({
    shapes,
    onAdd,
}: {
    shapes: SeatingShapeLimits[];
    onAdd: (shape: TableShape) => void;
}) {
    return (
        <nav
            aria-label="Agregar al croquis"
            className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-x-hidden"
        >
            {shapes.map((shape) => (
                <button
                    key={shape.value}
                    type="button"
                    onClick={() => onAdd(shape.value)}
                    title={`Agregar ${tableShapes[shape.value].label.toLowerCase()}`}
                    className="hover:bg-accent focus-visible:ring-ring flex w-22 flex-none flex-col lg:w-full items-center gap-0.5 rounded-lg border border-transparent px-1 py-2 text-xs leading-tight outline-none hover:border-border focus-visible:ring-2"
                >
                    <ShapePreview shape={shape.value} capacity={shape.default} />
                    {tableShapes[shape.value].label}
                    <span className="text-muted-foreground text-[11px]">
                        {tableShapes[shape.value].hint}
                    </span>
                </button>
            ))}
        </nav>
    );
}

function ShapePreview({
    shape,
    capacity,
}: {
    shape: TableShape;
    capacity: number;
}) {
    const geometry = tableGeometry({
        shape,
        capacity,
        options: shape === 'u_shape' ? { inner_seats: true } : {},
    });
    const width = geometry.extent.width + 10;
    const height = geometry.extent.height + 10;
    const body = geometry.body;

    return (
        <svg
            viewBox={`${-width} ${-height} ${2 * width} ${2 * height}`}
            className="h-11 w-16"
            aria-hidden
        >
            {geometry.seats.map((seat, index) => (
                <rect
                    key={index}
                    x={seat.x - 18}
                    y={seat.y - 18}
                    width="36"
                    height="36"
                    rx="8"
                    className="fill-card stroke-foreground/50 stroke-[5]"
                />
            ))}
            {body.kind === 'circle' && (
                <circle r={body.r} className="fill-primary/80" />
            )}
            {body.kind === 'rect' && (
                <rect
                    x={body.x}
                    y={body.y}
                    width={body.width}
                    height={body.height}
                    rx="6"
                    className={
                        shape === 'dance_floor'
                            ? 'fill-primary/25'
                            : shape === 'stage'
                              ? 'fill-muted-foreground/30'
                              : 'fill-primary/80'
                    }
                />
            )}
            {body.kind === 'path' && (
                <path d={body.d} className="fill-primary/80" />
            )}
        </svg>
    );
}
