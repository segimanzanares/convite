import { Head } from '@inertiajs/react';
import { CheckIcon, CopyIcon } from 'lucide-react';
import DataTable from '@/components/data-table';
import Heading from '@/components/heading';
import StatCard from '@/components/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import { formatDate, formatMoney } from '@/lib/format';
import { commissionStatusLabels, orderStatusLabels } from '@/lib/labels';
import { dashboard } from '@/routes';
import type { Partner, PartnerSale, PartnerSummary } from '@/types';

type Props = {
    partner: Pick<
        Partner,
        | 'name'
        | 'code'
        | 'commission_type'
        | 'commission_percent'
        | 'discount_percent'
        | 'link'
    > & {
        /** An active reseller shares their own site rather than a short link. */
        has_site: boolean;
    };
    summary: PartnerSummary;
    sales: PartnerSale[];
};

/**
 * A partner user's home: the sales they brought and what they earn on them. A reseller charges their clients their own
 * price and pays Convite the order's price; any other partner earns a commission once their client pays in full.
 */
export default function PartnerDashboard({ partner, summary, sales }: Props) {
    const [copiedText, copy] = useClipboard();
    const isReseller = partner.commission_type === 'resale';

    return (
        <>
            <Head title="Panel" />

            <div className="space-y-10 p-4">
                <Heading
                    title="Panel"
                    description={
                        isReseller
                            ? `Las ventas de ${partner.name} y lo que ganas en cada una`
                            : `Las ventas de ${partner.name} y tus comisiones (${Number(partner.commission_percent)}%)`
                    }
                />

                <section className="border-sidebar-border/70 dark:border-sidebar-border space-y-3 rounded-xl border p-4">
                    <div>
                        <h2 className="font-medium">
                            {partner.has_site ? 'Tu sitio' : 'Tu enlace'}
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            {partner.has_site ? (
                                'Compártelo con tus clientes: muestra tus precios, con tu marca, y sus mensajes de WhatsApp te llegan a ti.'
                            ) : (
                                <>
                                    Compártelo para que tus clientes lleguen con
                                    tu código{' '}
                                    <span className="font-mono font-semibold">
                                        {partner.code}
                                    </span>
                                    {!isReseller &&
                                        partner.discount_percent > 0 &&
                                        ` y su ${partner.discount_percent}% de descuento`}
                                    .
                                </>
                            )}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <code className="bg-muted max-w-full truncate rounded px-2 py-1 text-xs">
                            {partner.link}
                        </code>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copy(partner.link)}
                        >
                            {copiedText === partner.link ? (
                                <CheckIcon />
                            ) : (
                                <CopyIcon />
                            )}
                            Copiar
                        </Button>
                    </div>
                </section>

                <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard label="Ventas" value={summary.sales_count} />
                    {isReseller ? (
                        <>
                            <StatCard
                                label="Cobrado a tus clientes"
                                value={formatMoney(summary.resale_total)}
                            />
                            <StatCard
                                label="Tu ganancia"
                                value={formatMoney(summary.margin_total)}
                            />
                            <StatCard
                                label="Por pagar a Convite"
                                value={formatMoney(summary.balance_due)}
                            />
                        </>
                    ) : (
                        <>
                            <StatCard
                                label="Comisión pendiente"
                                value={formatMoney(summary.commission_pending)}
                                hint="Cuando tus clientes terminen de pagar"
                            />
                            <StatCard
                                label="Por cobrar"
                                value={formatMoney(summary.commission_earned)}
                                hint="Convite te la paga"
                            />
                            <StatCard
                                label="Cobrada"
                                value={formatMoney(summary.commission_paid)}
                            />
                        </>
                    )}
                </dl>

                <section className="space-y-4">
                    <Heading variant="small" title="Tus ventas" />

                    <DataTable
                        columns={[
                            'Cliente',
                            { label: 'Estado', desktop: true },
                            isReseller ? 'Tu ganancia' : 'Comisión',
                            ...(isReseller
                                ? [{ label: 'Por pagar', desktop: true }]
                                : []),
                        ]}
                        empty="Aún no hay ventas con tu código."
                        isEmpty={sales.length === 0}
                    >
                        {sales.map((sale) => (
                            <tr key={sale.id}>
                                <td className="px-2 py-3 font-medium md:px-4">
                                    {sale.client_name}
                                    <div className="text-muted-foreground text-xs font-normal">
                                        {sale.plan_name} ·{' '}
                                        {formatDate(sale.created_at)}
                                    </div>
                                </td>
                                <td className="hidden px-4 py-3 md:table-cell">
                                    <Badge variant="outline">
                                        {orderStatusLabels[sale.status]}
                                    </Badge>
                                </td>
                                <td className="px-2 py-3 md:px-4">
                                    {sale.commission_type === 'resale' ? (
                                        <ResaleMargin sale={sale} />
                                    ) : (
                                        <>
                                            <span className="font-medium whitespace-nowrap">
                                                {formatMoney(
                                                    sale.commission_amount ?? 0,
                                                )}
                                            </span>
                                            {sale.commission_status && (
                                                <div className="text-muted-foreground text-xs">
                                                    {
                                                        commissionStatusLabels[
                                                            sale
                                                                .commission_status
                                                        ]
                                                    }
                                                </div>
                                            )}
                                        </>
                                    )}
                                </td>
                                {isReseller && (
                                    <td className="hidden px-4 py-3 whitespace-nowrap md:table-cell">
                                        {formatMoney(sale.balance)}
                                        <div className="text-muted-foreground text-xs">
                                            De {formatMoney(sale.price)}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </DataTable>
                </section>
            </div>
        </>
    );
}

/** What the reseller keeps on a sale: what they charged their client minus what Convite charges them. */
function ResaleMargin({ sale }: { sale: PartnerSale }) {
    if (sale.partner_margin === null) {
        return (
            <span className="text-muted-foreground text-xs">
                Sin tu precio registrado
            </span>
        );
    }

    return (
        <>
            <span className="font-medium whitespace-nowrap">
                {formatMoney(sale.partner_margin)}
            </span>
            <div className="text-muted-foreground text-xs">
                Cobraste {formatMoney(sale.partner_price ?? 0)}
            </div>
        </>
    );
}

PartnerDashboard.layout = {
    breadcrumbs: [{ title: 'Panel', href: dashboard() }],
};
