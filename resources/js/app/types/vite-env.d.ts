/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_APP_NAME?: string;
    /** WhatsApp number of the business, for the landing page's contact links. */
    readonly VITE_CONTACT_WHATSAPP: string;
    /** Google Analytics of the landing page. */
    readonly VITE_GA_ID: string;
    /** Link to a sample tribute video (a reel or post) for the services page; empty hides its demo button. */
    readonly VITE_DEMO_TRIBUTE_VIDEO_URL?: string;
    /** Link to a sample video invitation (a reel or post) for the services page; empty hides its demo button. */
    readonly VITE_DEMO_VIDEO_INVITATION_URL?: string;
}
