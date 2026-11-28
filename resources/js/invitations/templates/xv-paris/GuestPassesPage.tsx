import { GuestPasses } from '../../components/print-card/GuestPasses';
import { toCelebrant } from '../../lib/eventContent';
import type { XvContent } from '../../types/invitation';
import './theme.css';
import './print.css';

const SAMPLE_GUESTS = `Familia Navarro Ibarra, 4, 2
Camila Reyes y acompañante, 2, 5
Emiliano Paz, 1, 5
Familia Torres Aguilar, 5, 3
Isabella y Daniela Vega, 2, 6
Madrina Silvia, 1, 1`;

export function GuestPassesPage({ invitation }: { invitation: XvContent }) {
  const celebrant = toCelebrant(invitation);

  return (
    <GuestPasses
      themeClassName="theme-xv-paris"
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
