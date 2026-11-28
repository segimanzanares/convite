import { GuestPasses } from '../../components/print-card/GuestPasses';
import { toCelebrant } from '../../lib/eventContent';
import type { XvContent } from '../../types/invitation';
import './theme.css';
import './print.css';

const SAMPLE_GUESTS = `Familia Morales Peña, 4, 3
Andrea Luna y acompañante, 2, 5
Diego Salgado, 1, 5
Familia Cortés Vidal, 5, 2
Mariana y Renata Solís, 2, 7
Abuelita Rosa, 1, 1`;

export function GuestPassesPage({ invitation }: { invitation: XvContent }) {
  const celebrant = toCelebrant(invitation);

  return (
    <GuestPasses
      themeClassName="theme-xv-mariposas"
      documentTitle={`Pases — XV años de ${celebrant.name}`}
      names={[celebrant.firstName]}
      eyebrow="Mis XV años"
      dateLabel={celebrant.footerDateLabel}
      // One list per invitation: several invitations may share this template
      storageKey={`convite:guest-passes:${window.location.pathname}`}
      sampleGuests={SAMPLE_GUESTS}
    />
  );
}

export default GuestPassesPage;
