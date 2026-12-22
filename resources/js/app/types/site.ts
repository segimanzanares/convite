/** What a partner's site shows of them instead of Convite (App\\Services\\SiteService::props). */
export type Site = {
    name: string;
    code: string;
    /** The WhatsApp their visitors write to, in wa.me's format. */
    whatsapp: string | null;
};
