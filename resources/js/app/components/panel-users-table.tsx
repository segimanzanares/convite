import { MailIcon, TrashIcon } from 'lucide-react';
import ConfirmDialog from '@/components/confirm-dialog';
import DataTable from '@/components/data-table';
import { Button } from '@/components/ui/button';
import type { ClientUser } from '@/types';

/**
 * The panel users of a client or a partner, each with the actions to resend the email to choose their password and to
 * remove their access.
 */
export default function PanelUsersTable({
    users,
    onResendPasswordReset,
    onRemove,
}: {
    users: ClientUser[];
    onResendPasswordReset: (user: ClientUser) => Promise<unknown>;
    onRemove: (user: ClientUser) => Promise<unknown>;
}) {
    return (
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
                            onConfirm={() => onResendPasswordReset(user)}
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
                            onConfirm={() => onRemove(user)}
                        />
                    </td>
                </tr>
            ))}
        </DataTable>
    );
}
