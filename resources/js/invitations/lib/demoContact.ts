import { hasWhatsappContact } from '../config/contact';

/** Sent by InvitationController to published demos only (see DemoShowcaseService::contactProps). */
export interface DemoContact {
  template: string;
  plan: string | null;
  /** The partner's or client's code the visitor came with, as on the landing page's WhatsApp links. */
  code: string | null;
  /** The partner's WhatsApp on their site; null on Convite's, which writes to VITE_CONTACT_WHATSAPP. */
  whatsapp: string | null;
}

export const contactOf = (props: Record<string, unknown>) => (props.demoContact as DemoContact | null | undefined) ?? null;

/** Whether the page shows the floating WhatsApp button, which the music player then sits under (see MusicPlayer). */
export const showsDemoContactButton = (props: Record<string, unknown>) => {
  const contact = contactOf(props);

  return contact !== null && (contact.whatsapp !== null || hasWhatsappContact());
};
