import { GuestPasses } from '../../components/print-card/GuestPasses';
import { toCouple } from '../../lib/eventContent';
import type { WeddingContent } from '../../types/invitation';
import './theme.css';
import './print.css';

const SAMPLE_GUESTS = `Familia Villaseñor Paz, 4, 1
Daniela Ugarte y acompañante, 2, 6
Joaquín Herrán, 1, 6
Familia Lozano Arce, 3, 3
Mía y Gael Santibáñez, 2, 2
Tía Consuelo, 1, 1`;

export function GuestPassesPage({ invitation }: { invitation: WeddingContent }) {
  const couple = toCouple(invitation);

  return (
    <GuestPasses
      themeClassName="theme-boda-deco"
      documentTitle={`Pases — ${couple.names[0]} & ${couple.names[1]}`}
      names={couple.names}
      eyebrow="Tu lugar en la gala"
      dateLabel={couple.footerDateLabel}
      // One list per invitation: several invitations may share this template
      storageKey={`convite:guest-passes:${window.location.pathname}`}
      sampleGuests={SAMPLE_GUESTS}
    />
  );
}

export default GuestPassesPage;
