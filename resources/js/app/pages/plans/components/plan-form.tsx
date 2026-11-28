import { Form } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DialogBody, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useInertiaFormValidation } from '@/hooks/use-inertia-form-validation';
import { planFeatureLabels, planTypeLabels } from '@/lib/labels';
import { max, maxLength, min, numeric, required } from '@/lib/validators';
import type { Plan, PlanFeature, PlanType, ValidationSchema } from '@/types';
import type { RouteFormDefinition } from '@/wayfinder';

type Props = {
    formRequest: RouteFormDefinition<'post'>;
    submitLabel: string;
    features: PlanFeature[];
    defaultValues?: Plan;
};

const schema: ValidationSchema = {
    name: [required('El nombre es obligatorio.'), maxLength(255)],
    slug: [required('El identificador es obligatorio.'), maxLength(255)],
    price: [required('El precio es obligatorio.'), numeric(), min(0)],
    max_guests: [numeric(), min(1)],
    max_seats_per_guest: [numeric(), min(1), max(50)],
    sort_order: [required('El orden es obligatorio.'), numeric(), min(0), max(1000)],
};

export default function PlanForm({
    formRequest,
    submitLabel,
    features,
    defaultValues,
}: Props) {
    const { formRef, onBefore, onChange } = useInertiaFormValidation(schema);
    // Web invitations have features and guest limits; the services of /servicios show their details instead
    const [type, setType] = useState<PlanType>(
        defaultValues?.type ?? 'web_invitation',
    );
    const isWeb = type === 'web_invitation';

    return (
        <Form
            ref={formRef}
            onBefore={onBefore}
            onChange={onChange}
            {...formRequest}
            options={{ preserveScroll: true }}
            className="flex min-h-0 flex-1 flex-col gap-4"
        >
            {({ processing, errors }) => (
                <>
                    <DialogBody className="space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="type">Tipo</Label>
                            <Select
                                name="type"
                                value={type}
                                onValueChange={(value) =>
                                    setType(value as PlanType)
                                }
                            >
                                <SelectTrigger id="type" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {(
                                        Object.keys(
                                            planTypeLabels,
                                        ) as PlanType[]
                                    ).map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {planTypeLabels[option]}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-muted-foreground text-xs">
                                {isWeb
                                    ? 'Se muestra en los precios de la página principal.'
                                    : 'Es una opción del servicio en la página de servicios.'}
                            </p>
                            <InputError message={errors.type} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nombre</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    placeholder="Estándar"
                                    defaultValue={defaultValues?.name}
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="slug">Identificador</Label>
                                <Input
                                    id="slug"
                                    name="slug"
                                    placeholder="estandar"
                                    defaultValue={defaultValues?.slug}
                                />
                                <InputError message={errors.slug} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="price">Precio (MXN)</Label>
                                <Input
                                    id="price"
                                    name="price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    defaultValue={defaultValues?.price}
                                />
                                <InputError message={errors.price} />
                            </div>

                            {isWeb ? (
                            <>
                            <div className="grid gap-2">
                                <Label htmlFor="max_guests">
                                    Límite de invitaciones
                                </Label>
                                <Input
                                    id="max_guests"
                                    name="max_guests"
                                    type="number"
                                    min="1"
                                    placeholder="Sin lista de invitados"
                                    defaultValue={
                                        defaultValues?.max_guests ?? undefined
                                    }
                                />
                                <InputError message={errors.max_guests} />
                            </div>

                            <div className="grid gap-2 sm:col-start-2">
                                <Label htmlFor="max_seats_per_guest">
                                    Lugares por invitación
                                </Label>
                                <Input
                                    id="max_seats_per_guest"
                                    name="max_seats_per_guest"
                                    type="number"
                                    min="1"
                                    max="50"
                                    placeholder="Hasta 50"
                                    defaultValue={
                                        defaultValues?.max_seats_per_guest ??
                                        undefined
                                    }
                                />
                                <p className="text-muted-foreground text-xs">
                                    Cuántas personas puede incluir cada
                                    invitación (familia o grupo).
                                </p>
                                <InputError
                                    message={errors.max_seats_per_guest}
                                />
                            </div>
                            </>
                            ) : (
                                <div className="grid gap-2">
                                    <Label htmlFor="price_note">
                                        Nota del precio
                                    </Label>
                                    <Input
                                        id="price_note"
                                        name="price_note"
                                        placeholder="Incluye hasta 50 pases"
                                        defaultValue={
                                            defaultValues?.price_note ??
                                            undefined
                                        }
                                    />
                                    <InputError message={errors.price_note} />
                                </div>
                            )}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="description">Descripción</Label>
                            <Textarea
                                id="description"
                                name="description"
                                rows={3}
                                defaultValue={
                                    defaultValues?.description ?? undefined
                                }
                            />
                            <InputError message={errors.description} />
                        </div>

                        {!isWeb && (
                            <div className="grid gap-2">
                                <Label htmlFor="details">Qué incluye</Label>
                                <Textarea
                                    id="details"
                                    name="details"
                                    rows={4}
                                    placeholder={'Duración de hasta 3 minutos\nSus fotos con transiciones y su canción de fondo'}
                                    defaultValue={defaultValues?.details?.join(
                                        '\n',
                                    )}
                                />
                                <p className="text-muted-foreground text-xs">
                                    Una línea por cada punto de la lista.
                                </p>
                                <InputError
                                    message={
                                        errors.details ??
                                        Object.entries(errors).find(([key]) =>
                                            key.startsWith('details.'),
                                        )?.[1]
                                    }
                                />
                            </div>
                        )}

                        {isWeb && (
                        <fieldset className="grid gap-3">
                            <legend className="mb-3 text-sm font-medium">
                                Funciones
                            </legend>
                            {features.map((feature) => (
                                <div
                                    key={feature}
                                    className="flex items-center gap-3"
                                >
                                    <Checkbox
                                        id={`feature-${feature}`}
                                        name="features[]"
                                        value={feature}
                                        defaultChecked={defaultValues?.features.includes(
                                            feature,
                                        )}
                                    />
                                    <Label htmlFor={`feature-${feature}`}>
                                        {planFeatureLabels[feature]}
                                    </Label>
                                </div>
                            ))}
                            <p className="text-muted-foreground text-xs">
                                Con «Lista de invitados», «Confirmaciones en
                                línea», «Galería en vivo» o «Libro de buenos
                                deseos», el cliente puede tener acceso al panel.
                            </p>
                            <InputError message={errors.features} />
                        </fieldset>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="sort_order">Orden</Label>
                                <Input
                                    id="sort_order"
                                    name="sort_order"
                                    type="number"
                                    min="0"
                                    defaultValue={defaultValues?.sort_order ?? 0}
                                />
                                <InputError message={errors.sort_order} />
                            </div>

                            <div className="flex items-center gap-3 sm:pt-6">
                                <Checkbox
                                    id="is_active"
                                    name="is_active"
                                    value="1"
                                    defaultChecked={
                                        defaultValues?.is_active ?? true
                                    }
                                />
                                <Label htmlFor="is_active">
                                    Se ofrece a nuevos clientes
                                </Label>
                            </div>

                            {!isWeb && (
                                <div className="flex items-center gap-3 sm:col-start-2">
                                    <Checkbox
                                        id="is_featured"
                                        name="is_featured"
                                        value="1"
                                        defaultChecked={
                                            defaultValues?.is_featured ?? false
                                        }
                                    />
                                    <Label htmlFor="is_featured">
                                        Destacar entre las opciones del servicio
                                    </Label>
                                </div>
                            )}
                        </div>
                    </DialogBody>

                    <DialogFooter>
                        <Button disabled={processing}>{submitLabel}</Button>
                    </DialogFooter>
                </>
            )}
        </Form>
    );
}
