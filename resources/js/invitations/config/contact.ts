const WHATSAPP_NUMBER = import.meta.env.VITE_CONTACT_WHATSAPP?.trim();

/** A chat with Convite's WhatsApp, or null when VITE_CONTACT_WHATSAPP is not set. */
export function buildWhatsappUrl(message: string): string | null {
  if (!WHATSAPP_NUMBER) return null;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Whether VITE_CONTACT_WHATSAPP is set, so the pages may offer a chat with Convite. */
export function hasWhatsappContact(): boolean {
  return Boolean(WHATSAPP_NUMBER);
}
