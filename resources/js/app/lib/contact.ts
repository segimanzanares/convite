const WHATSAPP_NUMBER = import.meta.env.VITE_CONTACT_WHATSAPP?.trim();

if (import.meta.env.DEV && !WHATSAPP_NUMBER) {
    console.warn(
        'VITE_CONTACT_WHATSAPP no está configurado. Copia .env.example a .env.local y define el número de WhatsApp del negocio.',
    );
}

/**
 * A chat with Convite's WhatsApp, or with the given number (a partner's, on their site, see useSiteWhatsapp). '#'
 * without a number.
 */
export function buildWhatsappUrl(
    message: string,
    number: string | null = WHATSAPP_NUMBER ?? null,
) {
    if (!number) return '#';
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
