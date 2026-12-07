import {
    CopyIcon,
    MinusIcon,
    PlusIcon,
    RotateCcwIcon,
    RotateCwIcon,
    TrashIcon,
    XIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    fixtureSizes,
    hasSeats,
    tableName,
    tableShapes,
} from '@/lib/seating';
import { cn } from '@/lib/utils';
import type {
    SeatingGuest,
    SeatingShapeLimits,
    SeatingTable,
    SeatingTableOptions,
    TableShape,
} from '@/types';

/** A guest sitting at the table, with the index of their assignment. */
export type SeatedRow = {
    index: number;
    guest: SeatingGuest;
    /** Seats they take now: none when they said they will not come. */
    seats: number;
};

type Props = {
    table: SeatingTable;
    shapes: SeatingShapeLimits[];
    occupied: number;
    rows: SeatedRow[];
    colorOf: (group: string | null) => string;
    /** Called when a text field gets focus, so undo goes back to before the typing. */
    onEditStart: () => void;
    onChange: (changes: Partial<SeatingTable>, record?: boolean) => void;
    onSeats: (index: number, delta: number) => void;
    onRemove: (index: number) => void;
    onDuplicate: () => void;
    onDelete: () => void;
    onClose: () => void;
};

/** The selected table: its name, shape, chairs and turn, and who sits at it. */
export default function TableInspector({
    table,
    shapes,
    occupied,
    rows,
    colorOf,
    onEditStart,
    onChange,
    onSeats,
    onRemove,
    onDuplicate,
    onDelete,
    onClose,
}: Props) {
    const seated = hasSeats(table.shape);
    const limits = shapes.find((shape) => shape.value === table.shape);
    const over = occupied > table.capacity;
    const full = seated && occupied === table.capacity && occupied > 0;

    const changeShape = (shape: TableShape) => {
        const next = shapes.find((candidate) => candidate.value === shape);

        if (!next) {
            return;
        }

        onChange({
            shape,
            capacity: Math.min(
                next.max,
                Math.max(next.min, table.capacity || next.default),
            ),
            options: shape === 'u_shape' ? { inner_seats: true } : {},
        });
    };

    const setOption = (options: SeatingTableOptions, record = true) =>
        onChange({ options: { ...table.options, ...options } }, record);

    const fixture = fixtureSizes[table.shape];

    return (
        <section className="space-y-4 border-b p-4">
            <div className="flex items-center justify-between gap-2">
                <h2 className="font-medium">
                    {seated ? tableName(table.label) : table.label}
                    <span className="text-muted-foreground font-normal">
                        {' '}
                        · {tableShapes[table.shape].label}
                    </span>
                </h2>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    aria-label="Cerrar"
                >
                    <XIcon />
                </Button>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="table-label">
                    {seated ? 'Nombre o número' : 'Nombre'}
                </Label>
                <Input
                    id="table-label"
                    value={table.label}
                    maxLength={30}
                    onFocus={onEditStart}
                    onChange={(event) =>
                        onChange({ label: event.target.value }, false)
                    }
                    onBlur={(event) =>
                        event.target.value.trim() === '' &&
                        onChange({ label: seated ? '1' : tableShapes[table.shape].label }, false)
                    }
                />
                {seated && (
                    <p className="text-muted-foreground text-xs">
                        Un número se muestra como “Mesa 4”. Así aparece en los
                        pases y en la puerta.
                    </p>
                )}
            </div>

            {seated && limits ? (
                <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                        <Label htmlFor="table-shape">Forma</Label>
                        <Select
                            value={table.shape}
                            onValueChange={(value) =>
                                changeShape(value as TableShape)
                            }
                        >
                            <SelectTrigger id="table-shape" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {shapes
                                    .filter((shape) => shape.has_seats)
                                    .map((shape) => (
                                        <SelectItem
                                            key={shape.value}
                                            value={shape.value}
                                        >
                                            {tableShapes[shape.value].label}
                                        </SelectItem>
                                    ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-2">
                        <Label>
                            Sillas{' '}
                            <span className="text-muted-foreground font-normal">
                                ({limits.min}–{limits.max})
                            </span>
                        </Label>
                        <div className="flex w-max items-center rounded-md border">
                            <Button
                                variant="ghost"
                                size="icon"
                                disabled={table.capacity <= limits.min}
                                onClick={() =>
                                    onChange({ capacity: table.capacity - 1 })
                                }
                                aria-label="Quitar una silla"
                            >
                                <MinusIcon />
                            </Button>
                            <output className="min-w-10 text-center font-semibold tabular-nums">
                                {table.capacity}
                            </output>
                            <Button
                                variant="ghost"
                                size="icon"
                                disabled={table.capacity >= limits.max}
                                onClick={() =>
                                    onChange({ capacity: table.capacity + 1 })
                                }
                                aria-label="Agregar una silla"
                            >
                                <PlusIcon />
                            </Button>
                        </div>
                    </div>
                </div>
            ) : (
                fixture && (
                    <div className="grid grid-cols-2 gap-3">
                        {(['width', 'height'] as const).map((dimension) => (
                            <div key={dimension} className="grid gap-2">
                                <Label htmlFor={`table-${dimension}`}>
                                    {dimension === 'width'
                                        ? 'Ancho (m)'
                                        : 'Largo (m)'}
                                </Label>
                                <Input
                                    id={`table-${dimension}`}
                                    type="number"
                                    min={1}
                                    max={20}
                                    step={0.5}
                                    value={
                                        (table.options[dimension] ??
                                            fixture[dimension]) / 100
                                    }
                                    onFocus={onEditStart}
                                    onChange={(event) =>
                                        setOption(
                                            {
                                                [dimension]: Math.round(
                                                    Math.min(
                                                        20,
                                                        Math.max(
                                                            1,
                                                            Number(
                                                                event.target
                                                                    .value,
                                                            ) || 1,
                                                        ),
                                                    ) * 100,
                                                ),
                                            },
                                            false,
                                        )
                                    }
                                />
                            </div>
                        ))}
                    </div>
                )
            )}

            {(table.shape === 'rectangular' || table.shape === 'imperial') && (
                <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                        checked={table.options.one_sided === true}
                        onCheckedChange={(checked) =>
                            setOption({ one_sided: checked === true })
                        }
                    />
                    Sillas de un solo lado (mesa de honor)
                </label>
            )}
            {table.shape === 'u_shape' && (
                <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                        checked={table.options.inner_seats !== false}
                        onCheckedChange={(checked) =>
                            setOption({ inner_seats: checked === true })
                        }
                    />
                    Sillas también por dentro de la herradura
                </label>
            )}
            {seated &&
                (table.options.one_sided ? (
                    <p className="text-muted-foreground text-xs">
                        El acomodo automático no usa la mesa de honor: sus
                        invitados se sientan a mano.
                    </p>
                ) : (
                    <label className="flex items-start gap-2 text-sm">
                        <Checkbox
                            className="mt-0.5"
                            checked={table.options.reserved === true}
                            onCheckedChange={(checked) =>
                                setOption({ reserved: checked === true })
                            }
                        />
                        <span>
                            Reservada
                            <span className="text-muted-foreground block text-xs">
                                El acomodo automático no la usa; sus invitados
                                se sientan a mano.
                            </span>
                        </span>
                    </label>
                ))}

            <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Giro</span>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                        onChange({ rotation: (table.rotation + 345) % 360 })
                    }
                >
                    <RotateCcwIcon />
                    15°
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                        onChange({ rotation: (table.rotation + 15) % 360 })
                    }
                >
                    <RotateCwIcon />
                    15°
                </Button>
                <span className="text-muted-foreground text-sm tabular-nums">
                    {table.rotation}°
                </span>
            </div>

            {seated && (
                <div className="space-y-2">
                    <div className="bg-muted h-2 overflow-hidden rounded-full">
                        <div
                            className={cn(
                                'h-full',
                                over
                                    ? 'bg-destructive'
                                    : full
                                      ? 'bg-emerald-600 dark:bg-emerald-400'
                                      : 'bg-primary',
                            )}
                            style={{
                                width: `${table.capacity ? Math.min(100, (occupied / table.capacity) * 100) : 0}%`,
                            }}
                        />
                    </div>
                    <p
                        className={cn(
                            'text-sm',
                            over ? 'text-destructive' : 'text-muted-foreground',
                        )}
                    >
                        {over
                            ? `Sobran ${occupied - table.capacity} personas: agrega sillas o mueve a alguien.`
                            : `${occupied} de ${table.capacity} lugares ocupados · ${table.capacity - occupied} libres`}
                    </p>

                    {rows.length === 0 ? (
                        <p className="text-muted-foreground text-sm">
                            Nadie en esta mesa. Arrastra invitados desde la
                            lista o tócalos y luego toca la mesa.
                        </p>
                    ) : (
                        <ul className="grid gap-1">
                            {rows.map(({ index, guest, seats }) => (
                                <li
                                    key={index}
                                    className="bg-muted/60 flex items-center gap-2 rounded-md px-2 py-1.5 text-sm"
                                >
                                    <span
                                        className="size-2.5 flex-none rounded-full"
                                        style={{
                                            background: colorOf(guest.group),
                                        }}
                                    />
                                    <span
                                        className={cn(
                                            'min-w-0 flex-1 truncate',
                                            seats === 0 &&
                                                'text-muted-foreground line-through',
                                        )}
                                        title={guest.name}
                                    >
                                        {guest.name}
                                    </span>
                                    {seats === 0 ? (
                                        <span className="text-muted-foreground text-xs">
                                            No asistirá
                                        </span>
                                    ) : (
                                        <>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="size-7"
                                                onClick={() =>
                                                    onSeats(index, -1)
                                                }
                                                aria-label={`Un lugar menos para ${guest.name}`}
                                            >
                                                <MinusIcon />
                                            </Button>
                                            <span className="w-5 text-center font-semibold tabular-nums">
                                                {seats}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="size-7"
                                                onClick={() =>
                                                    onSeats(index, 1)
                                                }
                                                aria-label={`Un lugar más para ${guest.name}`}
                                            >
                                                <PlusIcon />
                                            </Button>
                                        </>
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-7"
                                        onClick={() => onRemove(index)}
                                        aria-label={`Quitar a ${guest.name} de la mesa`}
                                    >
                                        <XIcon />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={onDuplicate}>
                    <CopyIcon />
                    Duplicar
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive"
                    onClick={onDelete}
                >
                    <TrashIcon />
                    Eliminar
                </Button>
            </div>
        </section>
    );
}
