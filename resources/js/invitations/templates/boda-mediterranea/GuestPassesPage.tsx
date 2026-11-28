import { GuestPasses } from '../../components/print-card/GuestPasses';
import { toCouple } from '../../lib/eventContent';
import type { WeddingContent } from '../../types/invitation';
import './theme.css';
import './print.css';

const SAMPLE_GUESTS = `Familia Marín Olvera, 4, 2
Renata Aguilar y acompañante, 2, 4
Emilio Bravo, 1, 4
Familia Quiroga Lenz, 3, 3
Sara y Tomás Ibáñez, 2, 1
Tío Arturo, 1, 1`;

export function GuestPassesPage({ invitation }: { invitation: WeddingContent }) {
  const couple = toCouple(invitation);

  return (
    <GuestPasses
      themeClassName="theme-boda-mediterranea"
      documentTitle={`Pases — ${couple.names[0]} & ${couple.names[1]}`}
      names={couple.names}
      eyebrow="Tu lugar a bordo"
      dateLabel={couple.footerDateLabel}
      // One list per invitation: several invitations may share this template
      storageKey={`convite:guest-passes:${window.location.pathname}`}
      sampleGuests={SAMPLE_GUESTS}
    />
  );
}

export default GuestPassesPage;
