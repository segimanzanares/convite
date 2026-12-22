import type { OrderStatus } from "./order";
import type { PlanFeature, PlanType } from "./plan";

/** What kind of business or person a partner is (App\Enums\PartnerKind). */
export type PartnerKind =
    "wedding_planner" | "influencer" | "venue" | "photographer" | "other";

/**
 * How a partner earns (App\Enums\CommissionType): a percent of each order, or reselling at their own price and
 * keeping the difference.
 */
export type CommissionType = "percent" | "resale";

/** Where a partner's commission on an order stands (App\Enums\CommissionStatus). */
export type CommissionStatus = "pending" | "earned" | "paid";

/** What a partner's orders add up to; quotes are left out. */
export type PartnerSummary = {
    sales_count: number;
    sales_total: string;
    /** Of orders not paid in full yet. */
    commission_pending: string;
    /** Owed to the partner: their orders are paid in full. */
    commission_earned: string;
    commission_paid: string;
    /** What a reseller's clients were charged, on the orders whose price was recorded. */
    resale_total: string;
    /** What a reseller keeps: what they charged minus the orders' price. */
    margin_total: string;
    /** What is still to be paid on the orders: by a reseller, what they owe Convite. */
    balance_due: string;
};

/** An "aliado" who brings clients for a commission. */
export type Partner = {
    id: number;
    name: string;
    kind: PartnerKind;
    phone: string | null;
    email: string | null;
    code: string;
    commission_type: CommissionType;
    /** Null for resellers. */
    commission_percent: string | null;
    discount_percent: number;
    is_active: boolean;
    notes: string | null;
    /** The logo their site shows instead of Convite's, or null to show their name. */
    logo_url: string | null;
    /** The short link they share, e.g. https://convite.mx/a/ANAPLANNER. */
    link: string;
    /** Quotes included. Only sent on the list. */
    orders_count?: number;
    /** Only sent when the partner's orders were loaded. */
    summary?: PartnerSummary;
    created_at: string;
};

/** A reseller's prices, by plan id and by extra feature; a plan or extra without one is not offered on their site. */
export type PartnerPrices = {
    plans: Record<number, string>;
    extras: Partial<Record<PlanFeature, string>>;
};

/** A partner as offered by the order forms; a reseller comes with their prices, to suggest what they charged. */
export type PartnerOption = Pick<
    Partner,
    "id" | "name" | "code" | "commission_type" | "is_active"
> & { prices: PartnerPrices | null };

/** A plan or an extra on a reseller's price list, with Convite's price, the least they may sell it at. */
export type PartnerCatalog = {
    plans: {
        id: number;
        name: string;
        type: PlanType;
        base_price: string;
        price: string | null;
    }[];
    extras: { feature: PlanFeature; base_price: string; price: string | null }[];
};

/** An order as the partner who brought it sees it on their dashboard. */
export type PartnerSale = {
    id: number;
    client_name: string;
    plan_name: string;
    type: PlanType;
    status: OrderStatus;
    price: string;
    balance: string;
    commission_type: CommissionType | null;
    commission_amount: string | null;
    commission_status: CommissionStatus | null;
    partner_price: string | null;
    partner_margin: string | null;
    created_at: string;
};
