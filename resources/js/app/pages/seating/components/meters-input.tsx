import { useState } from 'react';
import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';

type MetersInputProps = Omit<
    ComponentProps<typeof Input>,
    'type' | 'min' | 'max' | 'value' | 'onChange'
> & {
    /** The length in centimetres. */
    value: number;
    /** Bounds, in metres. */
    min: number;
    max: number;
    /** Receives the new length in centimetres, always within the bounds. */
    onCommit: (centimetres: number) => void;
};

/**
 * A length typed in metres. While the field has focus it keeps what was
 * typed, so "20" can be written through a "2" below the minimum, and only
 * passes on the values within the bounds; leaving it clamps what is left.
 */
export function MetersInput({
    value,
    min,
    max,
    onCommit,
    onBlur,
    ...props
}: MetersInputProps) {
    const [draft, setDraft] = useState<string | null>(null);
    const toCentimetres = (meters: number) =>
        Math.round(Math.min(max, Math.max(min, meters)) * 100);

    return (
        <Input
            {...props}
            type="number"
            min={min}
            max={max}
            value={draft ?? value / 100}
            onChange={(event) => {
                const typed = event.target.value;
                const meters = Number(typed);

                setDraft(typed);

                if (typed !== '' && meters >= min && meters <= max) {
                    onCommit(toCentimetres(meters));
                }
            }}
            onBlur={(event) => {
                if (draft !== null) {
                    const meters = Number(draft);

                    if (draft !== '' && Number.isFinite(meters)) {
                        onCommit(toCentimetres(meters));
                    }

                    setDraft(null);
                }

                onBlur?.(event);
            }}
        />
    );
}
