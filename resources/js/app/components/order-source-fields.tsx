import { useState } from 'react';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { orderSourceLabels } from '@/lib/labels';
import type { CommissionType, OrderSource, PartnerOption } from '@/types';

const NO_SOURCE = 'none';
const NO_PARTNER = 'none';

/**
 * How the client found Convite, for the order forms. A referral asks for the referral code of the client who
 * recommended them, which arrives in their first WhatsApp message when they came through a referral link. While the
 * referral program is off, the referral option is left out unless the order already is one. A partner's
 * recommendation asks which partner ("aliado"), whose code arrives in the client's first WhatsApp message when they
 * came through the partner's link; a vendor outside the program may be left without one, and then no commission is
 * owed. A reseller ("Reventa") charges their client their own price, which the form records next to the order's price
 * (what Convite charges them). An order keeps the commission type it was assigned with while it keeps its partner.
 */
export default function OrderSourceFields({
    source: initialSource = null,
    referralCode = '',
    partnerId: initialPartnerId = null,
    commissionType: initialCommissionType = null,
    partnerPrice = null,
    suggestPartnerPrice,
    allowReferral,
    partners,
    errors,
}: {
    source?: OrderSource | null;
    referralCode?: string;
    partnerId?: number | null;
    /** The order's own commission type, kept while it keeps its partner. */
    commissionType?: CommissionType | null;
    partnerPrice?: string | null;
    /** What a reseller charges for what the order sells, from their prices; filled in until it is typed over. */
    suggestPartnerPrice?: (partner: PartnerOption) => string | null;
    allowReferral: boolean;
    partners: PartnerOption[];
    errors: Partial<
        Record<
            'source' | 'referral_code' | 'partner_id' | 'partner_price',
            string
        >
    >;
}) {
    const [source, setSource] = useState<string>(initialSource ?? NO_SOURCE);
    const [partnerId, setPartnerId] = useState<string>(
        initialPartnerId ? String(initialPartnerId) : NO_PARTNER,
    );
    const selectedPartner = partners.find(
        (partner) => String(partner.id) === partnerId,
    );
    const commissionType =
        initialCommissionType && partnerId === String(initialPartnerId)
            ? initialCommissionType
            : selectedPartner?.commission_type;
    const [typedPartnerPrice, setTypedPartnerPrice] = useState<string | null>(
        partnerPrice,
    );
    const suggestedPartnerPrice =
        selectedPartner && suggestPartnerPrice
            ? suggestPartnerPrice(selectedPartner)
            : null;

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid min-w-0 gap-2">
                <Label htmlFor="source">¿Cómo nos conoció?</Label>
                <Select value={source} onValueChange={setSource}>
                    <SelectTrigger id="source" className="w-full min-w-0">
                        <SelectValue className="min-w-0" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={NO_SOURCE}>Sin registrar</SelectItem>
                        {(
                            Object.entries(orderSourceLabels) as [
                                OrderSource,
                                string,
                            ][]
                        )
                            .filter(
                                ([value]) =>
                                    allowReferral || value !== 'referral',
                            )
                            .map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                    <span className="truncate">{label}</span>
                                </SelectItem>
                            ))}
                    </SelectContent>
                </Select>
                <input
                    type="hidden"
                    name="source"
                    value={source === NO_SOURCE ? '' : source}
                />
                <InputError message={errors.source} />
            </div>

            {source === 'referral' && (
                <div className="grid min-w-0 gap-2">
                    <Label htmlFor="referral_code">Código de referido</Label>
                    <Input
                        id="referral_code"
                        name="referral_code"
                        defaultValue={referralCode}
                        autoComplete="off"
                        className="uppercase"
                        placeholder="Ej. MARIA7K2Q"
                    />
                    <InputError message={errors.referral_code} />
                </div>
            )}

            {source === 'partner' && (
                <div className="grid min-w-0 gap-2">
                    <Label htmlFor="partner_id">Aliado</Label>
                    <Select value={partnerId} onValueChange={setPartnerId}>
                        <SelectTrigger
                            id="partner_id"
                            className="w-full min-w-0"
                        >
                            <SelectValue className="min-w-0" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={NO_PARTNER}>
                                <span className="truncate">
                                    Sin aliado (no genera comisión)
                                </span>
                            </SelectItem>
                            {partners.map((partner) => (
                                <SelectItem
                                    key={partner.id}
                                    value={String(partner.id)}
                                >
                                    <span className="truncate">
                                        {partner.name} · {partner.code}
                                        {partner.commission_type === 'resale' &&
                                            ' · reventa'}
                                        {!partner.is_active && ' (inactivo)'}
                                    </span>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <input
                        type="hidden"
                        name="partner_id"
                        value={partnerId === NO_PARTNER ? '' : partnerId}
                    />
                    <InputError message={errors.partner_id} />
                </div>
            )}

            {source === 'partner' && commissionType === 'resale' && (
                <div className="grid min-w-0 gap-2 sm:col-span-2">
                    <Label htmlFor="partner_price">
                        Precio que cobra el aliado
                    </Label>
                    <Input
                        id="partner_price"
                        name="partner_price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={typedPartnerPrice ?? suggestedPartnerPrice ?? ''}
                        onChange={(event) =>
                            setTypedPartnerPrice(event.target.value)
                        }
                    />
                    <p className="text-muted-foreground text-xs">
                        Lo que le cobra a su cliente. El precio de la
                        contratación es lo que Convite le cobra al aliado, y la
                        diferencia es su ganancia.
                        {suggestedPartnerPrice !== null &&
                            typedPartnerPrice === null &&
                            ' Se sugiere con sus precios.'}
                    </p>
                    <InputError message={errors.partner_price} />
                </div>
            )}
        </div>
    );
}
