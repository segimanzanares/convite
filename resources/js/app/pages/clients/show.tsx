import { Head, Link, router } from '@inertiajs/react';
import {
    CheckIcon,
    CopyIcon,
    KeyRoundIcon,
    MailIcon,
    PencilIcon,
    PlusIcon,
    TrashIcon,
} from 'lucide-react';
import {
    edit,
    index,
    show,
} from '@/actions/App/Http/Controllers/Admin/ClientController';
import {
    create as createAccess,
    destroy as destroyAccess,
    sendPasswordReset,
} from '@/actions/App/Http/Controllers/Admin/ClientUserController';
import { edit as editInvitation } from '@/actions/App/Http/Controllers/Admin/InvitationController';
import {
    create as createOrder,
    show as showOrder,
} from '@/actions/App/Http/Controllers/Admin/OrderController';
import ConfirmDialog from '@/components/confirm-dialog';
import DataTable from '@/components/data-table';
import DetailButton from '@/components/detail-button';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import UrlModal from '@/components/url-modal';
import { useClipboard } from '@/hooks/use-clipboard';
import { formatDate, formatMoney } from '@/lib/format';
import {
    invitationLink,
    withoutPageLabel,
} from '@/lib/invitation-sections';
import {
    invitationStatusLabels,
    orderStatusLabels,
    planFeatureLabels,
} from '@/lib/labels';
import type {
    Client,
    ClientUser,
    Invitation,
    InvitationKind,
    Order,
    OrderExtraOption,
    PartnerOption,
    Plan,
} from '@/types';
import ClientAccessForm from './components/client-access-form';
import OrderCreateForm from './components/order-create-form';

type Props = {
    client: Client;
    orders: Order[];
    users: ClientUser[];
    invitations: Invitation[];
    canHavePanelAccess: boolean;
    plans: Plan[];
    referralsEnabled: boolean;
    partners: PartnerOption[];
    /** The kinds of event a video invitation's order may be for; only sent with the order form open. */
    eventKinds: InvitationKind[];
    extraOptions: OrderExtraOption[];
    modal: 'order' | 'access' | null;
};

export default function ClientShow({
    client,
    orders,
    users,
    invitations,
    canHavePanelAccess,
    plans,
    referralsEnabled,
    partners,
    eventKinds,
    extraOptions,
    modal,
}: Props) {
    const [copiedText, copy] = useClipboard();
    const referredSales = client.referred_orders_count ?? 0;

    const removeAccess = (user: ClientUser) =>
        new Promise((resolve) =>
            router.delete(destroyAccess({ client: client.id, user: user.id }), {
                preserveScroll: true,
                onFinish: resolve,
            }),
        );

    const resendPasswordReset = (user: ClientUser) =>
        new Promise((resolve) =>
            router.post(
                sendPasswordReset({ client: client.id, user: user.id }),
                {},
                { preserveScroll: true, onFinish: resolve },
            ),
        );

    return (
        <>
            <Head title={client.name} />

            <div className="space-y-10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Heading
                            title={client.name}
                            description={
                                [client.email, client.phone]
                                    .filter(Boolean)
                                    .join(' · ') || 'Sin datos de contacto'
                            }
                        />
                        {client.notes && (
                            <p className="text-muted-foreground -mt-6 max-w-prose text-sm whitespace-pre-line">
                                {client.notes}
                            </p>
                        )}
                    </div>

                    <Button variant="outline" asChild>
                        <Link href={edit(client.id)}>
                            <PencilIcon />
                            Editar
                        </Link>
                    </Button>
                </div>

                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <Heading variant="small" title="Contrataciones" />
                        <Button size="sm" asChild>
                            <Link
                                href={createOrder(client.id)}
                                preserveScroll
                                preserveState
                            >
                                <PlusIcon />
                                Nueva contratación
                            </Link>
                        </Button>
                    </div>

                    <DataTable
                        columns={[
                            'Plan',
                            { label: 'Precio', desktop: true },
                            { label: 'Pagado', desktop: true },
                            { label: 'Saldo', desktop: true },
                            'Estado',
                            '',
                        ]}
                        empty="Aún no hay contrataciones."
                        isEmpty={orders.length === 0}
                    >
                        {orders.map((order) => (
                            <tr key={order.id}>
                                <td className="px-2 py-3 font-medium md:px-4">
                                    <Link
                                        href={showOrder(order.id)}
                                        className="hover:underline"
                                    >
                                        {order.plan.name}
                                        {order.extras.map(
                                            (extra) =>
                                                ` + ${planFeatureLabels[extra.feature]}`,
                                        )}
                                    </Link>
                                    <div className="text-muted-foreground text-xs font-normal">
                                        {formatDate(order.created_at)}
                                    </div>
                                    <div className="text-muted-foreground text-xs font-normal md:hidden">
                                        {formatMoney(order.price)} · Saldo{' '}
                                        {formatMoney(order.balance ?? 0)}
                                    </div>
                                </td>
                                <td className="hidden px-4 py-3 md:table-cell">
                                    {formatMoney(order.price)}
                                </td>
                                <td className="hidden px-4 py-3 md:table-cell">
                                    {formatMoney(order.amount_paid ?? 0)}
                                </td>
                                <td className="hidden px-4 py-3 md:table-cell">
                                    {formatMoney(order.balance ?? 0)}
                                </td>
                                <td className="px-2 py-3 md:px-4">
                                    <Badge variant="outline">
                                        {orderStatusLabels[order.status]}
                                    </Badge>
                                </td>
                                <td className="px-2 py-3 text-right md:px-4">
                                    <DetailButton
                                        href={showOrder(order.id)}
                                        label={`Ver detalle del plan ${order.plan.name}`}
                                    />
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                </section>

                {referralsEnabled && (
                    <section className="space-y-4">
                        <Heading
                            variant="small"
                            title="Programa de referidos"
                            description="Quien llegue con este código o enlace tiene un descuento, y su contratación queda ligada a este cliente."
                        />
                        <div className="flex flex-wrap items-center gap-3">
                            <code className="bg-muted rounded-md px-3 py-1.5 font-mono text-sm font-semibold tracking-wider">
                                {client.referral_code}
                            </code>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copy(client.referral_url)}
                            >
                                {copiedText === client.referral_url ? (
                                    <CheckIcon />
                                ) : (
                                    <CopyIcon />
                                )}
                                Copiar enlace
                            </Button>
                            <span className="text-muted-foreground text-sm">
                                {referredSales === 1
                                    ? '1 venta recomendada'
                                    : `${referredSales} ventas recomendadas`}
                            </span>
                        </div>
                    </section>
                )}

                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <Heading
                            variant="small"
                            title="Acceso al panel"
                            description={
                                canHavePanelAccess
                                    ? 'Cuentas con las que el cliente administra sus invitados y confirmaciones.'
                                    : 'Disponible cuando una contratación incluye lista de invitados o confirmaciones en línea.'
                            }
                        />
                        {canHavePanelAccess && (
                            <Button size="sm" asChild>
                                <Link
                                    href={createAccess(client.id)}
                                    preserveScroll
                                    preserveState
                                >
                                    <KeyRoundIcon />
                                    Dar acceso
                                </Link>
                            </Button>
                        )}
                    </div>

                    {users.length > 0 && (
                        <DataTable
                            columns={[
                                'Nombre',
                                { label: 'Correo electrónico', desktop: true },
                                '',
                            ]}
                            empty=""
                            isEmpty={false}
                        >
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td className="px-2 py-3 font-medium md:px-4">
                                        {user.name}
                                        <div className="text-muted-foreground text-xs font-normal break-all md:hidden">
                                            {user.email}
                                        </div>
                                    </td>
                                    <td className="text-muted-foreground hidden px-4 py-3 md:table-cell">
                                        {user.email}
                                    </td>
                                    <td className="space-x-2 px-2 py-3 text-right whitespace-nowrap md:px-4">
                                        <ConfirmDialog
                                            trigger={
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    aria-label={`Reenviar a ${user.name} el correo para elegir su contraseña`}
                                                    title="Reenviar correo para restablecer la contraseña"
                                                >
                                                    <MailIcon />
                                                </Button>
                                            }
                                            title={`¿Reenviar el correo a ${user.name}?`}
                                            description={`Enviaremos a ${user.email} un enlace nuevo para elegir su contraseña. Los enlaces anteriores dejarán de funcionar.`}
                                            confirmLabel="Reenviar correo"
                                            onConfirm={() =>
                                                resendPasswordReset(user)
                                            }
                                        />
                                        <ConfirmDialog
                                            trigger={
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    aria-label={`Quitar acceso a ${user.name}`}
                                                >
                                                    <TrashIcon />
                                                </Button>
                                            }
                                            title={`¿Quitar el acceso a ${user.name}?`}
                                            description="Se eliminará su cuenta y ya no podrá entrar al panel."
                                            confirmLabel="Quitar acceso"
                                            variant="destructive"
                                            onConfirm={() => removeAccess(user)}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </DataTable>
                    )}
                </section>

                <section className="space-y-4">
                    <Heading
                        variant="small"
                        title="Invitaciones"
                        description="Se ligan a una contratación desde la sección Invitaciones."
                    />

                    <DataTable
                        columns={[
                            'Invitación',
                            { label: 'Evento', desktop: true },
                            'Estado',
                            '',
                        ]}
                        empty="Aún no hay invitaciones ligadas a este cliente."
                        isEmpty={invitations.length === 0}
                    >
                        {invitations.map((invitation) => (
                            <tr key={invitation.id}>
                                <td className="px-2 py-3 font-medium md:px-4">
                                    {invitation.title}
                                    {invitation.offers_web === false ? (
                                        <Link
                                            href={
                                                invitationLink(invitation).href
                                            }
                                            className="text-muted-foreground block text-xs font-normal hover:underline"
                                        >
                                            {withoutPageLabel(invitation)}
                                        </Link>
                                    ) : (
                                        <a
                                            href={invitation.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-muted-foreground block text-xs font-normal break-all hover:underline"
                                        >
                                            /i/{invitation.slug}
                                        </a>
                                    )}
                                    {invitation.event_date && (
                                        <div className="text-muted-foreground text-xs font-normal md:hidden">
                                            {formatDate(invitation.event_date)}
                                        </div>
                                    )}
                                </td>
                                <td className="hidden px-4 py-3 md:table-cell">
                                    {formatDate(invitation.event_date)}
                                </td>
                                <td className="px-2 py-3 md:px-4">
                                    <Badge variant="outline">
                                        {
                                            invitationStatusLabels[
                                                invitation.status
                                            ]
                                        }
                                    </Badge>
                                </td>
                                <td className="px-2 py-3 text-right md:px-4">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        asChild
                                    >
                                        <Link
                                            href={editInvitation(
                                                invitation.slug,
                                            )}
                                            aria-label={`Editar ${invitation.title}`}
                                        >
                                            <PencilIcon />
                                        </Link>
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                </section>
            </div>

            <UrlModal
                content={modal}
                closeHref={show(client.id)}
                title={(shown) =>
                    shown === 'order'
                        ? 'Nueva contratación'
                        : 'Dar acceso al panel'
                }
                description={(shown) =>
                    shown === 'order'
                        ? 'El precio se toma del plan y se puede ajustar.'
                        : 'Le enviaremos un correo para que elija su contraseña.'
                }
            >
                {(shown) =>
                    shown === 'order' ? (
                        <OrderCreateForm
                            client={client}
                            plans={plans}
                            referralsEnabled={referralsEnabled}
                            partners={partners}
                            eventKinds={eventKinds}
                            extraOptions={extraOptions}
                        />
                    ) : (
                        <ClientAccessForm client={client} />
                    )
                }
            </UrlModal>
        </>
    );
}

ClientShow.layout = (props: Props) => ({
    breadcrumbs: [
        { title: 'Clientes', href: index() },
        { title: props.client.name, href: show(props.client.id) },
    ],
});
