import { GuestPasses } from '../../components/print-card/GuestPasses';
import { toCouple } from '../../lib/eventContent';
import type { WeddingContent } from '../../types/invitation';
import './theme.css';
import './print.css';

const SAMPLE_GUESTS = `Familia Robles Garza, 4, 3
Ximena Treviño y acompañante, 2, 5
Hugo Salazar, 1, 5
Familia Ortiz Navarro, 3, 2
Inés y Bruno Castañeda, 2, 1
Abuela Lupita, 1, 1`;

export function GuestPassesPage({ invitation }: { invitation: WeddingContent }) {
  const couple = toCouple(invitation);

  return (
    <GuestPasses
      themeClassName="theme-boda-botanica"
      documentTitle={`Pases — ${couple.names[0]} & ${couple.names[1]}`}
      names={couple.names}
      eyebrow="Un lugar para ti en nuestro jardín"
      dateLabel={couple.footerDateLabel}
      // One list per invitation: several invitations may share this template
      storageKey={`convite:guest-passes:${window.location.pathname}`}
      sampleGuests={SAMPLE_GUESTS}
    />
  );
}

export default GuestPassesPage;
