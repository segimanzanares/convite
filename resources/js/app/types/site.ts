/** What a partner's site shows of them instead of Convite (App\\Services\\SiteService::props). */
export type Site = {
    name: string;
    /** Their logo, shown instead of Convite's; null to show their name. */
    logo_url: string | null;
    code: string;
    /** The WhatsApp their visitors write to, in wa.me's format. */
    whatsapp: string | null;
};
