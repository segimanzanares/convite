import { CheckIcon, RotateCcwIcon, TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ColorField, ContentSection } from "./content-fields";
import { useContentForm } from "./content-form-context";

/**
 * The design's own colors and the ones suggested in their place, from the template's template.json: its primary and,
 * for a template whose dark bands may take another tone, that tone ("dark").
 */
export type TemplatePalette = {
    primary: string | null;
    background: string | null;
    suggestions: { label: string; primary: string }[];
    dark: string | null;
    dark_suggestions: { label: string; dark: string }[];
};

const PATH = "content.colors.primary";
const DARK_PATH = "content.colors.dark";

/** Below this contrast against the template's background, the primary's titles and ornaments read poorly. */
const MIN_CONTRAST = 2;

function isHexColor(value: unknown): value is string {
    return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

/** WCAG relative luminance of a #RRGGBB color. */
function luminance(hex: string): number {
    const [red, green, blue] = [1, 3, 5].map((start) => {
        const channel = parseInt(hex.slice(start, start + 2), 16) / 255;

        return channel <= 0.03928
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string): number {
    const [lighter, darker] = [luminance(first), luminance(second)].sort(
        (a, b) => b - a,
    );

    return (lighter + 0.05) / (darker + 0.05);
}

/**
 * The colors of the invitation. The primary: the template's own, one of its suggestions or any other, from which the
 * invitation derives the shades of its titles, ornaments and buttons. And, when the template allows it, the tone of
 * its dark bands (cover, countdown, RSVP). See resources/js/invitations/styles/custom-colors.css.
 */
export function ColorsSection({ palette }: { palette: TemplatePalette }) {
    const form = useContentForm();
    const value = form.value(PATH);
    const custom = isHexColor(value) ? value.toUpperCase() : null;
    const lowContrast =
        custom !== null &&
        palette.background !== null &&
        contrast(custom, palette.background) < MIN_CONTRAST;

    return (
        <>
            <ContentSection
                title="Color principal"
                description="Tiñe los títulos, adornos, botones y tonos claros de la invitación y de sus imprimibles. Las ilustraciones y fotos de la plantilla conservan sus colores."
            >
                <ColorPicker
                    path={PATH}
                    original={palette.primary}
                    suggestions={palette.suggestions.map(
                        ({ label, primary }) => ({
                            label,
                            color: primary,
                        }),
                    )}
                />

                {lowContrast && (
                    <Alert>
                        <TriangleAlertIcon />
                        <AlertDescription>
                            Este color contrasta poco con el fondo de la
                            plantilla: los títulos y adornos se leerán con
                            dificultad. Revisa la invitación después de guardar.
                        </AlertDescription>
                    </Alert>
                )}
            </ContentSection>

            {palette.dark !== null && (
                <ContentSection
                    title="Fondo oscuro"
                    description="El tono de las secciones oscuras: la portada, el sobre de entrada, la cuenta regresiva, la confirmación y el libro de deseos. Elige un tono muy oscuro, para que los textos claros se sigan leyendo."
                >
                    <ColorPicker
                        path={DARK_PATH}
                        original={palette.dark}
                        suggestions={palette.dark_suggestions.map(
                            ({ label, dark }) => ({ label, color: dark }),
                        )}
                    />
                </ContentSection>
            )}
        </>
    );
}

/** The template's own color, its suggestions and a field for any other, stored at `path` (null keeps the template's). */
function ColorPicker({
    path,
    original,
    suggestions,
}: {
    path: string;
    original: string | null;
    suggestions: { label: string; color: string }[];
}) {
    const form = useContentForm();
    const value = form.value(path);
    const custom = isHexColor(value) ? value.toUpperCase() : null;

    const swatches = [
        ...(original
            ? [{ label: "Original", color: original, original: true }]
            : []),
        ...suggestions.map((suggestion) => ({
            ...suggestion,
            original: false,
        })),
    ];

    return (
        <>
            <div className="grid gap-2">
                <Label>Sugeridos para esta plantilla</Label>
                <div className="flex flex-wrap gap-3">
                    {swatches.map((swatch) => {
                        const selected = swatch.original
                            ? custom === null
                            : custom === swatch.color.toUpperCase();

                        return (
                            <button
                                key={swatch.label}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                    form.set(
                                        path,
                                        swatch.original ? null : swatch.color,
                                    )
                                }
                                className={cn(
                                    "flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition-colors hover:bg-accent",
                                    selected &&
                                        "border-primary ring-1 ring-primary",
                                )}
                            >
                                <span
                                    className="flex size-6 items-center justify-center rounded-full border border-black/10"
                                    style={{ backgroundColor: swatch.color }}
                                >
                                    {selected && (
                                        <CheckIcon
                                            className="size-3.5 text-white mix-blend-difference"
                                            aria-hidden="true"
                                        />
                                    )}
                                </span>
                                {swatch.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="flex flex-wrap items-end gap-3">
                <div className="w-full max-w-xs">
                    <ColorField path={path} label="Otro color" />
                </div>
                {custom !== null && (
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => form.set(path, null)}
                        className="mb-0.5"
                    >
                        <RotateCcwIcon />
                        Usar el de la plantilla
                    </Button>
                )}
            </div>
        </>
    );
}
