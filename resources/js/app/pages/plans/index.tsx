import { Head, Link, router } from '@inertiajs/react';
import { PlusIcon, XIcon } from 'lucide-react';
import {
    create,
    index,
    store,
    update,
} from '@/actions/App/Http/Controllers/Admin/PlanController';
import DataTable from '@/components/data-table';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import UrlModal from '@/components/url-modal';
import { useListQuery } from '@/hooks/use-list-query';
import { planTypeLabels } from '@/lib/labels';
import type { Plan, PlanFeature, PlanType } from '@/types';
import PlanForm from './components/plan-form';
import PlanRow from './components/plan-row';

/** The query string keys of the list, kept while its modals are open. */
const LIST_QUERY = ['type'] as const;

/** Radix Select items cannot have an empty value, so "no filter" uses this one. */
const ALL = 'all';

type Filters = {
    type: PlanType | null;
};

export default function PlansIndex({
    plans,
    filters,
    modal,
    plan,
    features,
}: {
    plans: Plan[];
    filters: Filters;
    modal: 'create' | 'edit' | null;
    plan: Plan | null;
    features: PlanFeature[];
}) {
    const query = useListQuery(LIST_QUERY);
    const isFiltered = Object.values(filters).some((value) => value !== null);

    return (
        <>
            <Head title="Planes" />

            <div className="space-y-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Planes"
                        description="Paquetes que se venden a los clientes. Los activos se muestran con su precio en la página principal."
                    />

                    <Button asChild>
                        <Link href={create({ query })} preserveScroll preserveState>
                            <PlusIcon />
                            Nuevo plan
                        </Link>
                    </Button>
                </div>

                <PlanFilters filters={filters} isFiltered={isFiltered} />

                <DataTable
                    columns={[
                        'Plan',
                        { label: 'Precio', desktop: true },
                        { label: 'Invitaciones', desktop: true },
                        { label: 'Funciones', desktop: true },
                        'Estado',
                        '',
                    ]}
                    empty={
                        isFiltered
                            ? 'Ningún plan coincide con los filtros.'
                            : 'Aún no hay planes.'
                    }
                    isEmpty={plans.length === 0}
                >
                    {plans.map((plan) => (
                        <PlanRow key={plan.id} plan={plan} query={query} />
                    ))}
                </DataTable>
            </div>

            <UrlModal
                content={modal === 'edit' ? plan : modal}
                closeHref={index({ query })}
                title={(shown) =>
                    shown === 'create' ? 'Nuevo plan' : 'Editar plan'
                }
                description={(shown) =>
                    shown === 'create'
                        ? 'Registra un paquete para vender a los clientes.'
                        : 'Los cambios no afectan las contrataciones ya vendidas.'
                }
            >
                {(shown) =>
                    shown !== 'create' ? (
                        <PlanForm
                            key={shown.id}
                            formRequest={update.form(shown.id, { query })}
                            submitLabel="Guardar"
                            features={features}
                            defaultValues={shown}
                        />
                    ) : (
                        <PlanForm
                            formRequest={store.form({ query })}
                            submitLabel="Crear plan"
                            features={features}
                        />
                    )
                }
            </UrlModal>
        </>
    );
}

/** Filters the plans by type. */
function PlanFilters({
    filters,
    isFiltered,
}: {
    filters: Filters;
    isFiltered: boolean;
}) {
    const apply = (changes: Partial<Record<keyof Filters, string | null>>) => {
        const next = {
            ...filters,
            ...Object.fromEntries(
                Object.entries(changes).map(([key, value]) => [
                    key,
                    value === ALL ? null : value,
                ]),
            ),
        };

        router.get(
            index({ query: next }),
            {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <div className="flex flex-wrap items-center gap-2">
            <Select
                value={filters.type ?? ALL}
                onValueChange={(type) => apply({ type })}
            >
                <SelectTrigger aria-label="Tipo" className="w-full sm:w-44">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={ALL}>Todos los tipos</SelectItem>
                    {Object.entries(planTypeLabels).map(
                        ([type, label]) => (
                            <SelectItem key={type} value={type}>
                                {label}
                            </SelectItem>
                        ),
                    )}
                </SelectContent>
            </Select>

            {isFiltered && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                        apply({
                            type: null,
                        })
                    }
                >
                    <XIcon />
                    Quitar filtros
                </Button>
            )}
        </div>
    );
}

PlansIndex.layout = {
    breadcrumbs: [{ title: 'Planes', href: index() }],
};
