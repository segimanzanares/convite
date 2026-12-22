const WHATSAPP_NUMBER = import.meta.env.VITE_CONTACT_WHATSAPP?.trim();

/**
 * A chat with Convite's WhatsApp, or with the given number (a partner's, on their site). Null without a number, e.g.
 * while VITE_CONTACT_WHATSAPP is not set.
 */
export function buildWhatsappUrl(message: string, number: string | null = WHATSAPP_NUMBER ?? null): string | null {
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Whether VITE_CONTACT_WHATSAPP is set, so the pages may offer a chat with Convite. */
export function hasWhatsappContact(): boolean {
  return Boolean(WHATSAPP_NUMBER);
}
