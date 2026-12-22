import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import {
    edit,
    update,
} from '@/actions/App/Http/Controllers/Admin/PartnerPriceController';
import {
    index as partnersIndex,
    show as showPartner,
} from '@/actions/App/Http/Controllers/Admin/PartnerController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/format';
import { planFeatureLabels, planTypeLabels } from '@/lib/labels';
import { dashboard } from '@/routes';
import type { PartnerCatalog } from '@/types';

type Props = {
    partner: { id: number; name: string };
    catalog: PartnerCatalog;
    /** The partner's own user, rather than an admin from the partner's page. */
    isOwnPartner: boolean;
};

/** A row of the price list: what Convite charges for it, the partner's price and what they keep. */
type PriceRow = {
    /** The form field, e.g. plans[3] or extras[wishes]. */
    name: string;
    /** The field's key in the errors, e.g. plans.3. */
    errorKey: string;
    label: string;
    detail?: string;
    basePrice: string;
};

export default function PartnerPricesEdit({
    partner,
    catalog,
    isOwnPartner,
}: Props) {
    const [prices, setPrices] = useState<Record<string, string>>(() => ({
        ...Object.fromEntries(
            catalog.plans.map((plan) => [
                `plans[${plan.id}]`,
                plan.price ?? '',
            ]),
        ),
        ...Object.fromEntries(
            catalog.extras.map((extra) => [
                `extras[${extra.feature}]`,
                extra.price ?? '',
            ]),
        ),
    }));

    const planRows: PriceRow[] = catalog.plans.map((plan) => ({
        name: `plans[${plan.id}]`,
        errorKey: `plans.${plan.id}`,
        label: plan.name,
        detail: planTypeLabels[plan.type],
        basePrice: plan.base_price,
    }));
    const extraRows: PriceRow[] = catalog.extras.map((extra) => ({
        name: `extras[${extra.feature}]`,
        errorKey: `extras.${extra.feature}`,
        label: planFeatureLabels[extra.feature],
        detail: 'Extra sobre el plan',
        basePrice: extra.base_price,
    }));

    return (
        <>
            <Head
                title={
                    isOwnPartner ? 'Mis precios' : `Precios de ${partner.name}`
                }
            />

            <div className="max-w-3xl space-y-8 p-4">
                <Heading
                    title={
                        isOwnPartner
                            ? 'Mis precios'
                            : `Precios de ${partner.name}`
                    }
                    description={
                        isOwnPartner
                            ? 'El precio al que vendes cada plan y extra. Convite te cobra su precio y la diferencia es tu ganancia. Lo que dejes vacío no se ofrece.'
                            : 'El precio al que el aliado vende cada plan y extra. Convite le cobra su precio y la diferencia es su ganancia. Lo que quede vacío no se ofrece.'
                    }
                />

                <Form
                    {...update.form(partner.id)}
                    options={{ preserveScroll: true }}
                    className="space-y-8"
                >
                    {({ processing, errors }) => (
                        <>
                            <PriceTable
                                title="Planes"
                                rows={planRows}
                                prices={prices}
                                errors={errors}
                                onChange={(name, value) =>
                                    setPrices((current) => ({
                                        ...current,
                                        [name]: value,
                                    }))
                                }
                            />

                            {extraRows.length > 0 && (
                                <PriceTable
                                    title="Extras"
                                    rows={extraRows}
                                    prices={prices}
                                    errors={errors}
                                    onChange={(name, value) =>
                                        setPrices((current) => ({
                                            ...current,
                                            [name]: value,
                                        }))
                                    }
                                />
                            )}

                            <Button disabled={processing}>
                                Guardar precios
                            </Button>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

function PriceTable({
    title,
    rows,
    prices,
    errors,
    onChange,
}: {
    title: string;
    rows: PriceRow[];
    prices: Record<string, string>;
    errors: Record<string, string | undefined>;
    onChange: (name: string, value: string) => void;
}) {
    return (
        <section className="space-y-3">
            <h2 className="font-medium">{title}</h2>
            <ul className="divide-y rounded-xl border">
                {rows.map((row) => {
                    const price = prices[row.name] ?? '';
                    const margin =
                        price === ''
                            ? null
                            : Number(price) - Number(row.basePrice);

                    return (
                        <li
                            key={row.name}
                            className="grid gap-3 p-4 sm:grid-cols-[1fr_10rem] sm:items-center"
                        >
                            <div className="min-w-0">
                                <label
                                    htmlFor={row.name}
                                    className="font-medium"
                                >
                                    {row.label}
                                </label>
                                <p className="text-muted-foreground text-xs">
                                    {row.detail && `${row.detail} · `}
                                    Convite: {formatMoney(row.basePrice)}
                                    {margin === null
                                        ? ' · No se ofrece'
                                        : margin >= 0 &&
                                          ` · Ganancia: ${formatMoney(margin)}`}
                                </p>
                                <InputError message={errors[row.errorKey]} />
                            </div>
                            <Input
                                id={row.name}
                                name={row.name}
                                type="number"
                                min={row.basePrice}
                                step="0.01"
                                placeholder="No se ofrece"
                                value={price}
                                onChange={(event) =>
                                    onChange(row.name, event.target.value)
                                }
                            />
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

PartnerPricesEdit.layout = (props: Props) => ({
    breadcrumbs: props.isOwnPartner
        ? [
              { title: 'Panel', href: dashboard() },
              { title: 'Mis precios', href: edit(props.partner.id) },
          ]
        : [
              { title: 'Aliados', href: partnersIndex() },
              {
                  title: props.partner.name,
                  href: showPartner(props.partner.id),
              },
              { title: 'Precios', href: edit(props.partner.id) },
          ],
});
