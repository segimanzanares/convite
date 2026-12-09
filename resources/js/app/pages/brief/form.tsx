import { router, usePage } from '@inertiajs/react';
import { CircleCheckIcon, ClipboardPenLineIcon, ImagePlusIcon, SendIcon, TriangleAlertIcon, XIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import EventPage from '@/components/event-page';
import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { BRIEF_GROUPS, briefCopy, uploadBriefPhoto } from '@/lib/brief';
import { formatDateTime } from '@/lib/format';
import type { BriefAnswers, BriefField, BriefForm, BriefPhoto } from '@/types';

/** The answers as the form edits them: every text as a string, both names and the photos with their preview. */
type Answers = Record<Exclude<BriefField, 'names' | 'photos'>, string> & {
    names: [string, string];
    photos: BriefPhoto[];
};

type TextField = Exclude<BriefField, 'names' | 'photos'>;

const TEXT_FIELDS: TextField[] = [
    'contact_name',
    'contact_phone',
    'celebrant',
    'age',
    'event_date',
    'event_time',
    'due_label',
    'baby_name',
    'parents',
    'godparents',
    'grandparents',
    'hosts',
    'venues',
    'program',
    'dress_code',
    'gifts',
    'story',
    'message',
    'music',
    'rsvp_whatsapp',
    'notes',
];

function initialAnswers(answers: BriefAnswers): Answers {
    const texts = Object.fromEntries(TEXT_FIELDS.map((field) => [field, String(answers[field] ?? '')])) as Record<
        TextField,
        string
    >;

    return {
        ...texts,
        names: [answers.names?.[0] ?? '', answers.names?.[1] ?? ''],
        photos: answers.photos ?? [],
    };
}

/**
 * The form a client opens from the link the admin sent them, to tell us the information of their invitation in their
 * own words: one question per part of the design, with an example of what to write. They may come back to correct
 * it; sending again replaces what they sent.
 */
export default function BriefFormPage() {
    const { brief } = usePage<{ brief: BriefForm }>().props;
    const [answers, setAnswers] = useState(() => initialAnswers(brief.answers));
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const [uploading, setUploading] = useState(0);
    const [justSent, setJustSent] = useState(false);
    const has = (field: BriefField) => brief.fields.includes(field);

    const set = <K extends keyof Answers>(field: K, value: Answers[K]) =>
        setAnswers((current) => ({ ...current, [field]: value }));

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        const payload = Object.fromEntries(
            brief.fields.map((field) => [field, field === 'photos' ? answers.photos.map((photo) => photo.path) : answers[field]]),
        );

        router.post(brief.store_url, payload, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                setErrors({});
                setJustSent(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            },
            onError: (validationErrors) => {
                setErrors(validationErrors);
                setJustSent(false);
                requestAnimationFrame(() =>
                    document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
                );
            },
        });
    };

    return (
        <EventPage
            headTitle={`Datos de tu invitación — ${brief.title}`}
            eyebrow="Datos de tu invitación"
            title={brief.title}
            icon={<ClipboardPenLineIcon />}
        >
            {justSent ? (
                <Alert className="mb-6 border-primary/30 bg-card">
                    <CircleCheckIcon />
                    <AlertTitle>¡Gracias! Recibimos tus datos</AlertTitle>
                    <AlertDescription>
                        Con ellos preparamos tu invitación. Si después quieres corregir o agregar algo, abre de nuevo este enlace,
                        cambia lo que necesites y vuelve a enviarlo.
                    </AlertDescription>
                </Alert>
            ) : (
                brief.submitted_at && (
                    <Alert className="mb-6 bg-card">
                        <CircleCheckIcon />
                        <AlertTitle>Ya nos enviaste tus datos</AlertTitle>
                        <AlertDescription>
                            Los recibimos el {formatDateTime(brief.submitted_at)}. Si quieres corregir o agregar algo, cámbialo
                            abajo y vuelve a enviarlo.
                        </AlertDescription>
                    </Alert>
                )
            )}

            <p className="text-sm text-muted-foreground">
                Cuéntanos con tus palabras lo que va en tu invitación; nosotros lo acomodamos en el diseño. Solo tu nombre y los
                nombres del evento son obligatorios: lo que aún no sepas, déjalo en blanco y nos lo compartes después.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-6" noValidate>
                {BRIEF_GROUPS.map((group) => {
                    const fields = group.fields.filter(has);

                    if (fields.length === 0) {
                        return null;
                    }

                    return (
                        <section key={group.title} className="space-y-5 rounded-xl border bg-card p-4 shadow-xs">
                            <h2 className="font-semibold tracking-tight">{group.title}</h2>
                            {fields.map((field) => {
                                if (field === 'names') {
                                    return (
                                        <NamesQuestion
                                            key={field}
                                            brief={brief}
                                            names={answers.names}
                                            errors={errors}
                                            onChange={(names) => set('names', names)}
                                        />
                                    );
                                }

                                if (field === 'photos') {
                                    return (
                                        <PhotosQuestion
                                            key={field}
                                            brief={brief}
                                            photos={answers.photos}
                                            error={errors.photos ?? Object.entries(errors).find(([key]) => key.startsWith('photos.'))?.[1]}
                                            onChange={(update) => setAnswers((current) => ({ ...current, photos: update(current.photos) }))}
                                            onUploading={(change) => setUploading((count) => count + change)}
                                        />
                                    );
                                }

                                return (
                                    <TextQuestion
                                        key={field}
                                        brief={brief}
                                        field={field}
                                        value={answers[field]}
                                        error={errors[field]}
                                        onChange={(value) => set(field, value)}
                                    />
                                );
                            })}
                        </section>
                    );
                })}

                {Object.keys(errors).length > 0 && (
                    <Alert variant="destructive" className="bg-card">
                        <TriangleAlertIcon />
                        <AlertTitle>Revisa los campos marcados</AlertTitle>
                    </Alert>
                )}

                <Button type="submit" size="lg" className="w-full" disabled={processing || uploading > 0}>
                    {processing ? <Spinner /> : <SendIcon />}
                    {uploading > 0 ? 'Subiendo fotos…' : brief.submitted_at ? 'Enviar de nuevo' : 'Enviar mis datos'}
                </Button>
            </form>
        </EventPage>
    );
}

function QuestionLabel({ htmlFor, label, hint, required }: { htmlFor?: string; label: string; hint?: string; required?: boolean }) {
    return (
        <div className="space-y-1">
            <Label htmlFor={htmlFor}>
                {label}
                {required && <span className="text-destructive">*</span>}
            </Label>
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
    );
}

const INPUT_TYPES: Partial<Record<TextField, string>> = {
    event_date: 'date',
    event_time: 'time',
    age: 'number',
    contact_phone: 'tel',
    rsvp_whatsapp: 'tel',
};

function TextQuestion({
    brief,
    field,
    value,
    error,
    onChange,
}: {
    brief: BriefForm;
    field: TextField;
    value: string;
    error?: string;
    onChange: (value: string) => void;
}) {
    const copy = briefCopy(field, brief.kind, brief.max_photos);
    const required = field === 'contact_name' || field === 'celebrant';
    const props = {
        id: field,
        value,
        placeholder: copy.placeholder,
        required,
        'aria-invalid': error ? true : undefined,
    };

    return (
        <div className="grid gap-2">
            <QuestionLabel htmlFor={field} label={copy.label} hint={copy.hint} required={required} />
            {copy.multiline ? (
                <Textarea {...props} rows={4} className="min-h-24" onChange={(event) => onChange(event.target.value)} />
            ) : (
                <Input
                    {...props}
                    type={INPUT_TYPES[field] ?? 'text'}
                    inputMode={field === 'age' ? 'numeric' : undefined}
                    onChange={(event) => onChange(event.target.value)}
                />
            )}
            <InputError message={error} />
        </div>
    );
}

function NamesQuestion({
    brief,
    names,
    errors,
    onChange,
}: {
    brief: BriefForm;
    names: [string, string];
    errors: Record<string, string>;
    onChange: (names: [string, string]) => void;
}) {
    const copy = briefCopy('names', brief.kind);
    const couple = brief.kind === 'wedding';
    const placeholders = couple ? ['Ej. Mariana', 'Ej. Daniel'] : ['Ej. Ana', 'Ej. Luis (opcional)'];

    return (
        <div className="grid gap-2">
            <QuestionLabel htmlFor="names-0" label={copy.label} hint={copy.hint} required />
            {([0, 1] as const).map((index) => (
                <div key={index} className="grid gap-1">
                    <Input
                        id={`names-${index}`}
                        value={names[index]}
                        placeholder={placeholders[index]}
                        required={couple || index === 0}
                        aria-label={`Nombre ${index + 1}`}
                        aria-invalid={errors[`names.${index}`] ? true : undefined}
                        onChange={(event) => onChange(index === 0 ? [event.target.value, names[1]] : [names[0], event.target.value])}
                    />
                    <InputError message={errors[`names.${index}`]} />
                </div>
            ))}
            <InputError message={errors.names} />
        </div>
    );
}

type PendingPhoto = { key: string; name: string; error?: string };

/**
 * Photos upload as soon as they are picked, one after the other; the form only sends where they were stored.
 */
function PhotosQuestion({
    brief,
    photos,
    error,
    onChange,
    onUploading,
}: {
    brief: BriefForm;
    photos: BriefPhoto[];
    error?: string;
    onChange: (update: (photos: BriefPhoto[]) => BriefPhoto[]) => void;
    onUploading: (change: number) => void;
}) {
    const copy = briefCopy('photos', brief.kind, brief.max_photos);
    const [pending, setPending] = useState<PendingPhoto[]>([]);
    const pickerRef = useRef<HTMLInputElement>(null);
    const room = brief.max_photos - photos.length - pending.filter((photo) => !photo.error).length;

    const pick = async (files: File[]) => {
        const chosen = files
            .slice(0, Math.max(0, room))
            .map((file, index) => ({ key: `${Date.now()}-${index}`, name: file.name, file }));

        setPending((current) => [...current, ...chosen.map(({ key, name }) => ({ key, name }))]);
        onUploading(chosen.length);

        for (const { key, file } of chosen) {
            try {
                const photo = await uploadBriefPhoto(brief.photo_url, file);
                onChange((current) => [...current, photo]);
                setPending((current) => current.filter((item) => item.key !== key));
            } catch (uploadError) {
                setPending((current) =>
                    current.map((item) => (item.key === key ? { ...item, error: (uploadError as Error).message } : item)),
                );
            } finally {
                onUploading(-1);
            }
        }
    };

    return (
        <div className="grid gap-3">
            <QuestionLabel label={copy.label} hint={copy.hint} />

            {(photos.length > 0 || pending.length > 0) && (
                <ul className="grid grid-cols-3 gap-1.5">
                    {photos.map((photo) => (
                        <li key={photo.path} className="relative aspect-square overflow-hidden rounded-md bg-muted">
                            <img src={photo.url} alt="" className="size-full object-cover" />
                            <button
                                type="button"
                                onClick={() => onChange((current) => current.filter((item) => item.path !== photo.path))}
                                className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white"
                                aria-label="Quitar foto"
                            >
                                <XIcon className="size-3.5" />
                            </button>
                        </li>
                    ))}
                    {pending.map((photo) => (
                        <li
                            key={photo.key}
                            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md bg-muted p-1 text-center text-[11px] leading-tight text-muted-foreground"
                        >
                            {photo.error ? (
                                <>
                                    <TriangleAlertIcon className="size-4 text-destructive" aria-hidden />
                                    <span className="line-clamp-3">{photo.error}</span>
                                    <button
                                        type="button"
                                        className="underline"
                                        onClick={() => setPending((current) => current.filter((item) => item.key !== photo.key))}
                                    >
                                        Quitar
                                    </button>
                                </>
                            ) : (
                                <Spinner />
                            )}
                        </li>
                    ))}
                </ul>
            )}

            <input
                ref={pickerRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(event) => {
                    void pick(Array.from(event.target.files ?? []));
                    event.target.value = '';
                }}
            />
            <Button type="button" variant="outline" disabled={room <= 0} onClick={() => pickerRef.current?.click()}>
                <ImagePlusIcon />
                {room <= 0 ? `Ya agregaste ${brief.max_photos} fotos` : 'Agregar fotos'}
            </Button>
            <InputError message={error} />
        </div>
    );
}
