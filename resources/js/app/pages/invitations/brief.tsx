import { Head, Link, router } from '@inertiajs/react';
import {
    CheckIcon,
    ClipboardPenLineIcon,
    CopyIcon,
    DownloadIcon,
    ExternalLinkIcon,
    FileTextIcon,
    LinkIcon,
    MessageCircleIcon,
    RefreshCwIcon,
    Trash2Icon,
} from 'lucide-react';
import { edit as editContent } from '@/actions/App/Http/Controllers/Admin/InvitationContentController';
import { destroyPhotos, index, regenerateLink } from '@/actions/App/Http/Controllers/Admin/InvitationBriefController';
import ConfirmDialog from '@/components/confirm-dialog';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import { BRIEF_GROUPS, briefCopy } from '@/lib/brief';
import { formatDate, formatDateTime } from '@/lib/format';
import { invitationBreadcrumbs } from '@/lib/invitation-sections';
import { invitationKindLabels } from '@/lib/labels';
import type { Auth, BriefAnswers, BriefField, BriefPanel, Invitation } from '@/types';

type Props = {
    invitation: Invitation;
    brief: BriefPanel;
};

/**
 * The client's brief: the private link where the client writes the information of their invitation, and what they
 * sent, to capture the content from it.
 */
export default function InvitationBrief({ invitation, brief }: Props) {
    const answers = brief.answers;

    return (
        <>
            <Head title={`Datos del cliente · ${invitation.title}`} />

            <div className="space-y-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Datos del cliente"
                        description={`${invitation.title}${invitation.kind ? ` · ${invitationKindLabels[invitation.kind]}` : ''}`}
                    />
                    <Button variant="outline" asChild>
                        <Link href={editContent(invitation.slug)}>
                            <FileTextIcon />
                            Capturar contenido
                        </Link>
                    </Button>
                </div>

                <LinkPanel invitation={invitation} url={brief.url} />

                {answers === null || !invitation.kind ? (
                    <div className="text-muted-foreground flex flex-col items-center gap-2 rounded-xl border border-dashed p-10 text-center text-sm">
                        <ClipboardPenLineIcon className="size-6" aria-hidden />
                        Aquí aparecerá lo que el cliente envíe desde el formulario.
                    </div>
                ) : (
                    <section className="space-y-4">
                        <p className="text-muted-foreground text-sm">
                            {brief.submitted_at && <>Enviado el {formatDateTime(brief.submitted_at)}. </>}
                            Si el cliente vuelve a enviar el formulario, estos datos se reemplazan.
                        </p>

                        <div className="grid gap-4 lg:grid-cols-2">
                            {BRIEF_GROUPS.map((group) => {
                                const fields = group.fields.filter(
                                    (field) => brief.fields.includes(field) && hasAnswer(answers, field),
                                );

                                if (fields.length === 0) {
                                    return null;
                                }

                                return (
                                    <section
                                        key={group.title}
                                        className="border-sidebar-border/70 dark:border-sidebar-border space-y-4 rounded-xl border p-4"
                                    >
                                        <h2 className="font-medium">{group.title}</h2>
                                        <dl className="space-y-4">
                                            {fields.map((field) => (
                                                <Answer
                                                    key={field}
                                                    label={briefCopy(field, invitation.kind!).label}
                                                    field={field}
                                                    answers={answers}
                                                    invitation={invitation}
                                                />
                                            ))}
                                        </dl>
                                    </section>
                                );
                            })}
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}

function hasAnswer(answers: BriefAnswers, field: BriefField): boolean {
    const value = answers[field];

    return Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && String(value) !== '';
}

/** One answer as text, to copy into the content form; the photos as thumbnails to download. */
function Answer({
    label,
    field,
    answers,
    invitation,
}: {
    label: string;
    field: BriefField;
    answers: BriefAnswers;
    invitation: Invitation;
}) {
    const [copied, copy] = useClipboard();

    if (field === 'photos') {
        return (
            <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground text-xs font-medium">{label}</dt>
                    <DeletePhotosButton invitation={invitation} />
                </div>
                <dd>
                    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {(answers.photos ?? []).map((photo, index) => (
                            <li key={photo.path} className="group relative aspect-square overflow-hidden rounded-md border">
                                <a href={photo.url} target="_blank" rel="noreferrer">
                                    <img src={photo.url} alt={`Foto ${index + 1}`} loading="lazy" className="size-full object-cover" />
                                </a>
                                <a
                                    href={photo.url}
                                    download
                                    className="absolute right-1 bottom-1 rounded-md bg-black/60 p-1 text-white"
                                    aria-label={`Descargar foto ${index + 1}`}
                                >
                                    <DownloadIcon className="size-3.5" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </dd>
            </div>
        );
    }

    const text = answerText(field, answers);

    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground text-xs font-medium">{label}</dt>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => copy(text)}
                    aria-label={`Copiar ${label.toLowerCase()}`}
                >
                    {copied === text ? <CheckIcon /> : <CopyIcon />}
                </Button>
            </div>
            <dd className="text-sm break-words whitespace-pre-line">{text}</dd>
        </div>
    );
}

/** Deletes every photo the client sent, after confirming; their other answers stay. */
function DeletePhotosButton({ invitation }: { invitation: Invitation }) {
    const deletePhotos = () =>
        new Promise((resolve) =>
            router.delete(destroyPhotos(invitation.slug), { preserveScroll: true, onFinish: resolve }),
        );

    return (
        <ConfirmDialog
            trigger={
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2Icon />
                    Borrar fotos
                </Button>
            }
            title="¿Borrar las fotos del cliente?"
            description="Se borrarán todas las fotos que envió desde el formulario y no se podrán recuperar. Descarga antes las que necesites. Sus demás datos y las fotos ya capturadas en el contenido se conservan."
            confirmLabel="Borrar fotos"
            variant="destructive"
            onConfirm={deletePhotos}
        />
    );
}

function answerText(field: BriefField, answers: BriefAnswers): string {
    switch (field) {
        case 'names':
            return (answers.names ?? []).join(' y ');
        case 'event_date':
            return answers.event_date ? formatDate(answers.event_date) : '';
        default:
            return String(answers[field] ?? '');
    }
}

/**
 * The link to send the client: copy it or share it by WhatsApp, and make a new one if it reached the wrong person.
 */
function LinkPanel({ invitation, url }: { invitation: Invitation; url: string | null }) {
    const [copiedUrl, copy] = useClipboard();

    const makeLink = () =>
        new Promise((resolve) =>
            router.post(regenerateLink(invitation.slug), {}, { preserveScroll: true, onFinish: resolve }),
        );

    const whatsappText = url
        ? `¡Hola! Para preparar tu invitación, por favor llena este formulario con sus datos: ${url}`
        : '';

    return (
        <section className="border-sidebar-border/70 dark:border-sidebar-border space-y-3 rounded-xl border p-4">
            <div>
                <h2 className="flex items-center gap-2 font-medium">
                    <LinkIcon className="size-4" aria-hidden />
                    Formulario para el cliente
                    {invitation.brief_submitted_at && <Badge variant="secondary">Recibido</Badge>}
                </h2>
                <p className="text-muted-foreground text-sm">
                    Envía este enlace al cliente: ahí escribe con sus palabras los nombres, la fecha, la familia, los lugares,
                    las fotos y lo demás de su invitación. Puede abrirlo de nuevo para corregir lo que envió.
                </p>
            </div>

            {url ? (
                <div className="flex flex-wrap items-center gap-2">
                    <code className="bg-muted max-w-full truncate rounded px-2 py-1 text-xs">{url}</code>
                    <Button variant="outline" size="sm" onClick={() => copy(url)}>
                        {copiedUrl === url ? <CheckIcon /> : <CopyIcon />}
                        Copiar
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <a href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noreferrer">
                            <MessageCircleIcon />
                            Enviar por WhatsApp
                        </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <a href={url} target="_blank" rel="noreferrer">
                            <ExternalLinkIcon />
                            Abrir
                        </a>
                    </Button>
                    <ConfirmDialog
                        trigger={
                            <Button variant="ghost" size="sm">
                                <RefreshCwIcon />
                                Generar nuevo
                            </Button>
                        }
                        title="¿Generar un nuevo enlace?"
                        description="El enlace actual dejará de funcionar. Lo que el cliente ya envió se conserva."
                        confirmLabel="Generar nuevo"
                        onConfirm={makeLink}
                    />
                </div>
            ) : (
                <Button variant="outline" onClick={makeLink}>
                    <LinkIcon />
                    Crear enlace
                </Button>
            )}
        </section>
    );
}

InvitationBrief.layout = (props: Props & { auth: Auth }) => ({
    breadcrumbs: invitationBreadcrumbs(props.auth.user.role, props.invitation, {
        title: 'Datos del cliente',
        href: index(props.invitation.slug),
    }),
});
