import type { Client } from './client';
import type { Invitation } from './invitation';
import type { CommissionStatus, CommissionType, Partner } from './partner';
import type { PlanFeature, PlanSnapshot, PlanType } from './plan';

export type OrderStatus = 'quoted' | 'active' | 'delivered' | 'archived';

/** How the client found Convite (App\Enums\OrderSource). */
export type OrderSource =
    | 'instagram'
    | 'tiktok'
    | 'facebook'
    | 'pinterest'
    | 'google'
    | 'invitation'
    | 'referral'
    | 'partner'
    | 'other';

export type PaymentMethod = 'cash' | 'transfer' | 'other';

export type Payment = {
    id: number;
    amount: string;
    paid_at: string;
    method: PaymentMethod;
    notes: string | null;
};

/** A file delivered with an order. */
export type OrderFile = {
    id: number;
    name: string;
    /** In bytes. */
    size: number;
    created_at: string;
};

/** A feature sold on top of a web invitation's plan, with its price (already part of the order's price). */
export type OrderExtra = {
    feature: PlanFeature;
    price: string;
};

/** An extra the order form offers, with its suggested price and the feature the plan must include for it. */
export type OrderExtraOption = OrderExtra & {
    requires: PlanFeature | null;
};

export type Order = {
    id: number;
    client_id: number;
    plan_id: number;
    price: string;
    plan: PlanSnapshot;
    /** The features sold on top of the plan. */
    extras: OrderExtra[];
    /** What the order sold (its plan's type, web_invitation for orders from before plans had one). */
    type: PlanType;
    grants_panel_access: boolean;
    /** The delivered files; only sent on the order page. */
    files?: OrderFile[];
    status: OrderStatus;
    notes: string | null;
    source: OrderSource | null;
    /** The client who recommended Convite. Only sent on the order page. */
    referrer?: Pick<Client, 'id' | 'name' | 'referral_code'> | null;
    /** The partner who brought the client, who earns a commission on the order. */
    partner_id: number | null;
    /** Only sent on the order page. */
    partner?: Pick<Partner, 'id' | 'name' | 'code'> | null;
    /** The partner's commission type when they were assigned; null without a partner. */
    commission_type: CommissionType | null;
    /** The partner's percent when they were assigned; null for a resale. */
    commission_percent: string | null;
    commission_amount: string | null;
    /** Only sent when the payments sum was loaded; null without a partner. */
    commission_status?: CommissionStatus | null;
    commission_paid_at: string | null;
    /** What a reselling partner charged their client. The order's price is what Convite charges the partner. */
    partner_price: string | null;
    /** What the reselling partner keeps, once their price is recorded. */
    partner_margin: string | null;
    /** Only sent when the payments sum was loaded. */
    amount_paid?: string;
    balance?: string;
    client?: Client;
    payments?: Payment[];
    invitations?: Invitation[];
    created_at: string;
};
