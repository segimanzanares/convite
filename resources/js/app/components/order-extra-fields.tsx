import { useState } from 'react';
import InputError from '@/components/input-error';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatMoney } from '@/lib/format';
import { planFeatureLabels } from '@/lib/labels';
import type { OrderExtra, OrderExtraOption, PlanFeature } from '@/types';

/**
 * The features sold on top of a web invitation's plan (e.g. the live gallery for a Básico invitation), for the order
 * forms. Only the extras the plan lacks, and whose required feature it includes, are offered. Each checked extra is
 * sent as extras[feature] with its price, and checking, unchecking or repricing one moves the order's price by the
 * difference through onPriceChange. onSelectionChange gets the extras checked after each change.
 */
export default function OrderExtraFields({
    options,
    planFeatures,
    extras = [],
    onPriceChange,
    onSelectionChange,
    errors,
}: {
    options: OrderExtraOption[];
    planFeatures: PlanFeature[];
    extras?: OrderExtra[];
    onPriceChange: (difference: number) => void;
    onSelectionChange?: (features: PlanFeature[]) => void;
    errors: Record<string, string | undefined>;
}) {
    const [selected, setSelected] = useState<
        Partial<Record<PlanFeature, string>>
    >(() =>
        Object.fromEntries(extras.map((extra) => [extra.feature, extra.price])),
    );

    const offered = options.filter(
        (option) =>
            !planFeatures.includes(option.feature) &&
            (option.requires === null ||
                planFeatures.includes(option.requires)),
    );

    if (offered.length === 0) {
        return null;
    }

    const toggle = (option: OrderExtraOption, checked: boolean) => {
        const price = selected[option.feature] ?? option.price;
        const next = { ...selected };

        if (checked) {
            next[option.feature] = price;
        } else {
            delete next[option.feature];
        }

        setSelected(next);
        onPriceChange((checked ? 1 : -1) * (Number(price) || 0));
        onSelectionChange?.(Object.keys(next) as PlanFeature[]);
    };

    const reprice = (feature: PlanFeature, price: string) => {
        onPriceChange((Number(price) || 0) - (Number(selected[feature]) || 0));
        setSelected((current) => ({ ...current, [feature]: price }));
    };

    return (
        <fieldset className="grid gap-3">
            <legend className="mb-3 text-sm font-medium">Extras</legend>
            {offered.map((option) => {
                const price = selected[option.feature];
                const id = `extra-${option.feature}`;

                return (
                    <div key={option.feature} className="grid gap-2">
                        <div className="flex items-center gap-3">
                            <Checkbox
                                id={id}
                                checked={price !== undefined}
                                onCheckedChange={(checked) =>
                                    toggle(option, checked === true)
                                }
                            />
                            <Label htmlFor={id} className="flex-1">
                                {planFeatureLabels[option.feature]}
                                {price === undefined && (
                                    <span className="text-muted-foreground font-normal">
                                        {formatMoney(option.price)}
                                    </span>
                                )}
                            </Label>
                            {price !== undefined && (
                                <Input
                                    name={`extras[${option.feature}]`}
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    aria-label={`Precio de ${planFeatureLabels[option.feature]}`}
                                    className="w-32"
                                    value={price}
                                    onChange={(event) =>
                                        reprice(
                                            option.feature,
                                            event.target.value,
                                        )
                                    }
                                />
                            )}
                        </div>
                        <InputError
                            message={errors[`extras.${option.feature}`]}
                        />
                    </div>
                );
            })}
            <p className="text-muted-foreground text-xs">
                El precio de cada extra se suma al de la contratación.
            </p>
            <InputError message={errors.extras} />
        </fieldset>
    );
}
