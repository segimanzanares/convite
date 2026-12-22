import { router } from "@inertiajs/react";
import { ImageIcon, TrashIcon, UploadIcon } from "lucide-react";
import { useRef, useState } from "react";
import {
    destroy as removeLogo,
    store as storeLogo,
} from "@/actions/App/Http/Controllers/Admin/PartnerLogoController";
import ConfirmDialog from "@/components/confirm-dialog";
import Heading from "@/components/heading";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { Partner } from "@/types";

/**
 * The logo a reseller's site shows instead of Convite's: in the panel, the landing page, the invitations' credit and
 * the emails. Without one, their site shows their name.
 */
export default function PartnerLogo({ partner }: { partner: Partner }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string>();
    const [confirmingRemoval, setConfirmingRemoval] = useState(false);

    const upload = (file: File | undefined) => {
        if (!file) {
            return;
        }

        router.post(
            storeLogo(partner.id),
            { logo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => {
                    setUploading(true);
                    setError(undefined);
                },
                onError: (errors) => setError(errors.logo),
                onFinish: () => {
                    setUploading(false);

                    if (inputRef.current) {
                        inputRef.current.value = "";
                    }
                },
            },
        );
    };

    const remove = () =>
        new Promise((resolve) =>
            router.delete(removeLogo(partner.id), {
                preserveScroll: true,
                onFinish: resolve,
            }),
        );

    return (
        <section className="space-y-4">
            <Heading
                variant="small"
                title="Logo"
                description="Su sitio, su panel, el crédito de sus invitaciones y los correos a sus clientes lo muestran en lugar del de Convite. Sin logo, muestran su nombre."
            />

            <div className="flex flex-wrap items-center gap-4">
                <div className="bg-muted flex h-20 w-48 items-center justify-center rounded-md border p-2">
                    {partner.logo_url ? (
                        <img
                            src={partner.logo_url}
                            alt={`Logo de ${partner.name}`}
                            className="max-h-full max-w-full object-contain"
                        />
                    ) : (
                        <span className="text-muted-foreground flex items-center gap-2 text-sm">
                            <ImageIcon className="size-4" />
                            {partner.name}
                        </span>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(event) => upload(event.target.files?.[0])}
                    />
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={uploading}
                        onClick={() => inputRef.current?.click()}
                    >
                        {uploading ? <Spinner /> : <UploadIcon />}
                        {partner.logo_url ? "Cambiar logo" : "Subir logo"}
                    </Button>
                    {partner.logo_url && (
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={uploading}
                            onClick={() => setConfirmingRemoval(true)}
                        >
                            <TrashIcon />
                            Quitar
                        </Button>
                    )}
                </div>
            </div>
            <p className="text-muted-foreground text-xs">
                JPG, PNG o WebP de hasta 4 MB. Mejor un PNG horizontal con fondo
                transparente.
            </p>
            <InputError message={error} />

            <ConfirmDialog
                open={confirmingRemoval}
                onOpenChange={setConfirmingRemoval}
                title="¿Quitar el logo?"
                description="Su sitio mostrará su nombre en su lugar."
                confirmLabel="Quitar"
                onConfirm={remove}
            />
        </section>
    );
}
