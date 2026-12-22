import { Head, Link, router } from '@inertiajs/react';
import { PencilIcon, PlusIcon, TrashIcon } from 'lucide-react';
import {
    index as clientsIndex,
    show as showClient,
} from '@/actions/App/Http/Controllers/Admin/ClientController';
import {
    destroy,
    edit,
    show,
} from '@/actions/App/Http/Controllers/Admin/OrderController';
import { show as showPartner } from '@/actions/App/Http/Controllers/Admin/PartnerController';
import CommissionAction from '@/components/commission-action';
import {
    create as createPayment,
    destroy as destroyPayment,
} from '@/actions/App/Http/Controllers/Admin/PaymentController';
import ConfirmDialog from '@/components/confirm-dialog';
import DataTable from '@/components/data-table';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import UrlModal from '@/components/url-modal';
import OrderFiles from './components/order-files';
import { formatDate, formatMoney } from '@/lib/format';
import { invitationLink } from '@/lib/invitation-sections';
import {
    commissionStatusLabels,
    orderSourceLabels,
    orderStatusLabels,
    paymentMethodLabels,
    planFeatureLabels,
    planTypeLabels,
} from '@/lib/labels';
import type {
    Order,
    OrderExtraOption,
    PartnerOption,
    Payment,
    PaymentMethod,
} from '@/types';
import OrderEditForm from './components/order-edit-form';
import PaymentForm from './components/payment-form';

type Props = {
    order: Order;
    paymentMethods: PaymentMethod[];
    referralsEnabled: boolean;
    partners: PartnerOption[];
    extraOptions: OrderExtraOption[];
    modal: 'edit' | 'payment' | null;
};

export default function OrderShow({
    order,
    paymentMethods,
    referralsEnabled,
    partners,
    extraOptions,
    modal,
}: Props) {
    const payments = order.payments ?? [];
    const invitations = order.invitations ?? [];

    const onConfirmDelete = () =>
        new Promise((resolve) =>
            router.delete(destroy(order.id), { onFinish: resolve }),
        );

    const removePayment = (payment: Payment) =>
        new Promise((resolve) =>
            router.delete(destroyPayment(payment.id), {
                preserveScroll: true,
                onFinish: resolve,
            }),
        );

    return (
        <>
            <Head title={`Contratación de ${order.client?.name}`} />

            <div className="space-y-10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title={
                            order.type === 'web_invitation'
                                ? `Plan ${order.plan.name}`
                                : `${planTypeLabels[order.type]} · ${order.plan.name}`
                        }
                        description={`${order.client?.name} · ${formatDate(order.created_at)}`}
                    />

                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link
                                href={edit(order.id)}
                                preserveScroll
                                preserveState
                            >
                                <PencilIcon />
                                Editar
                            </Link>
                        </Button>
                        {payments.length === 0 && (
                            <ConfirmDialog
                                trigger={
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        aria-label="Eliminar contratación"
                                    >
                                        <TrashIcon />
                                    </Button>
                                }
                                title="¿Eliminar la contratación?"
                                description="Sus invitaciones quedarán sin contratación. Esta acción no se puede deshacer."
                                confirmLabel="Eliminar"
                                variant="destructive"
                                onConfirm={onConfirmDelete}
                            />
                        )}
                    </div>
                </div>

                <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Summary label="Precio" value={formatMoney(order.price)} />
                    <Summary
                        label="Pagado"
                        value={formatMoney(order.amount_paid ?? 0)}
                    />
                    <Summary
                        label="Saldo pendiente"
                        value={formatMoney(order.balance ?? 0)}
                    />
                    <Summary
                        label="Estado"
                        value={orderStatusLabels[order.status]}
                    />
                </dl>

                <section className="space-y-3">
                    <Heading
                        variant="small"
                        title="Condiciones contratadas"
                        description="Copia del plan al momento de la venta; no cambia si el plan se edita."
                    />
                    <div className="flex flex-wrap gap-2 text-sm">
                        <Badge variant="secondary">
                            {order.plan.max_guests
                                ? `Hasta ${order.plan.max_guests} invitaciones`
                                : 'Sin lista de invitados'}
                        </Badge>
                        {order.plan.max_seats_per_guest && (
                            <Badge variant="secondary">
                                Hasta {order.plan.max_seats_per_guest} lugares
                                por invitación
                            </Badge>
                        )}
                        {order.plan.features.map((feature) => (
                            <Badge key={feature} variant="outline">
                                {planFeatureLabels[feature]}
                            </Badge>
                        ))}
                        {order.extras.map((extra) => (
                            <Badge key={extra.feature}>
                                Extra: {planFeatureLabels[extra.feature]} ·{' '}
                                {formatMoney(extra.price)}
                            </Badge>
                        ))}
                    </div>
                    {order.notes && (
                        <p className="text-muted-foreground max-w-prose text-sm whitespace-pre-line">
                            {order.notes}
                        </p>
                    )}
                    {order.source && (
                        <p className="text-muted-foreground text-sm">
                            Cómo nos conoció: {orderSourceLabels[order.source]}
                            {order.referrer && (
                                <>
                                    {' '}
                                    (
                                    <Link
                                        href={showClient(order.referrer.id)}
                                        className="text-foreground hover:underline"
                                    >
                                        {order.referrer.name}
                                    </Link>
                                    , código {order.referrer.referral_code})
                                </>
                            )}
                            {order.partner && (
                                <>
                                    {' '}
                                    (
                                    <Link
                                        href={showPartner(order.partner.id)}
                                        className="text-foreground hover:underline"
                                    >
                                        {order.partner.name}
                                    </Link>
                                    , código {order.partner.code})
                                </>
                            )}
                        </p>
                    )}
                </section>

                {order.partner && order.commission_type === 'resale' && (
                    <section className="space-y-3">
                        <Heading
                            variant="small"
                            title="Reventa del aliado"
                            description="El aliado le cobra a su cliente su propio precio; el de esta contratación es lo que Convite le cobra a él."
                        />
                        <div className="flex flex-wrap items-center gap-3 text-sm">
                            {order.partner_price === null ? (
                                <span className="text-muted-foreground">
                                    Sin el precio del aliado registrado; se
                                    captura al editar la contratación.
                                </span>
                            ) : (
                                <>
                                    <span className="font-semibold">
                                        {formatMoney(order.partner_margin ?? 0)}{' '}
                                        de ganancia
                                    </span>
                                    <span className="text-muted-foreground">
                                        Cobró {formatMoney(order.partner_price)}{' '}
                                        a su cliente; Convite le cobra{' '}
                                        {formatMoney(order.price)}
                                    </span>
                                </>
                            )}
                        </div>
                    </section>
                )}

                {order.partner && order.commission_status && (
                    <section className="space-y-3">
                        <Heading
                            variant="small"
                            title="Comisión del aliado"
                            description="Se le paga una vez que la contratación está pagada por completo."
                        />
                        <div className="flex flex-wrap items-center gap-3 text-sm">
                            <span className="font-semibold">
                                {formatMoney(order.commission_amount ?? 0)}
                            </span>
                            <span className="text-muted-foreground">
                                {order.commission_percent}% de{' '}
                                {formatMoney(order.price)}
                            </span>
                            <Badge
                                variant={
                                    order.commission_status === 'earned'
                                        ? 'default'
                                        : 'outline'
                                }
                            >
                                {
                                    commissionStatusLabels[
                                        order.commission_status
                                    ]
                                }
                                {order.commission_paid_at &&
                                    ` el ${formatDate(order.commission_paid_at)}`}
                            </Badge>
                            <CommissionAction order={order} />
                        </div>
                    </section>
                )}

                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <Heading variant="small" title="Pagos" />
                        <Button size="sm" asChild>
                            <Link
                                href={createPayment(order.id)}
                                preserveScroll
                                preserveState
                            >
                                <PlusIcon />
                                Registrar pago
                            </Link>
                        </Button>
                    </div>

                    <DataTable
                        columns={[
                            'Fecha',
                            'Monto',
                            { label: 'Método', desktop: true },
                            { label: 'Notas', desktop: true },
                            '',
                        ]}
                        empty="Aún no hay pagos registrados."
                        isEmpty={payments.length === 0}
                    >
                        {payments.map((payment) => (
                            <tr key={payment.id}>
                                <td className="px-2 py-3 md:px-4">
                                    <span className="whitespace-nowrap">
                                        {formatDate(payment.paid_at)}
                                    </span>
                                    <div className="text-muted-foreground text-xs md:hidden">
                                        {paymentMethodLabels[payment.method]}
                                        {payment.notes && ` · ${payment.notes}`}
                                    </div>
                                </td>
                                <td className="px-2 py-3 font-medium whitespace-nowrap md:px-4">
                                    {formatMoney(payment.amount)}
                                </td>
                                <td className="text-muted-foreground hidden px-4 py-3 md:table-cell">
                                    {paymentMethodLabels[payment.method]}
                                </td>
                                <td className="text-muted-foreground hidden px-4 py-3 md:table-cell">
                                    {payment.notes ?? '—'}
                                </td>
                                <td className="px-2 py-3 text-right md:px-4">
                                    <ConfirmDialog
                                        trigger={
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                aria-label="Eliminar pago"
                                            >
                                                <TrashIcon />
                                            </Button>
                                        }
                                        title="¿Eliminar el pago?"
                                        description={`Pago de ${formatMoney(payment.amount)} del ${formatDate(payment.paid_at)}.`}
                                        confirmLabel="Eliminar"
                                        variant="destructive"
                                        onConfirm={() => removePayment(payment)}
                                    />
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                </section>

                <OrderFiles order={order} />

                {invitations.length > 0 && (
                    <section className="space-y-3">
                        <Heading variant="small" title="Invitaciones" />
                        <ul className="space-y-1 text-sm">
                            {invitations.map((invitation) => (
                                <li key={invitation.id}>
                                    {invitationLink(invitation).external ? (
                                        <a
                                            href={invitation.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="hover:underline"
                                        >
                                            {invitation.title}
                                        </a>
                                    ) : (
                                        <Link
                                            href={
                                                invitationLink(invitation).href
                                            }
                                            className="hover:underline"
                                        >
                                            {invitation.title} (video)
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>

            <UrlModal
                content={modal}
                closeHref={show(order.id)}
                title={(shown) =>
                    shown === 'edit' ? 'Editar contratación' : 'Registrar pago'
                }
            >
                {(shown) =>
                    shown === 'edit' ? (
                        <OrderEditForm
                            order={order}
                            referralsEnabled={referralsEnabled}
                            partners={partners}
                            extraOptions={extraOptions}
                        />
                    ) : (
                        <PaymentForm
                            order={order}
                            paymentMethods={paymentMethods}
                        />
                    )
                }
            </UrlModal>
        </>
    );
}

function Summary({ label, value }: { label: string; value: string }) {
    return (
        <div className="border-sidebar-border/70 dark:border-sidebar-border rounded-xl border p-4">
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="mt-1 text-lg font-semibold">{value}</dd>
        </div>
    );
}

OrderShow.layout = (props: Props) => ({
    breadcrumbs: [
        { title: 'Clientes', href: clientsIndex() },
        {
            title: props.order.client?.name ?? 'Cliente',
            href: showClient(props.order.client_id),
        },
        { title: `Plan ${props.order.plan.name}`, href: show(props.order.id) },
    ],
});
