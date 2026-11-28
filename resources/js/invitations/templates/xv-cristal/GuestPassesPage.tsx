import { GuestPasses } from '../../components/print-card/GuestPasses';
import { toCelebrant } from '../../lib/eventContent';
import type { XvContent } from '../../types/invitation';
import './theme.css';
import './print.css';

const SAMPLE_GUESTS = `Familia Garza Treviño, 4, 2
Valentina Ortiz y acompañante, 2, 6
Sebastián Leal, 1, 6
Familia Ochoa Ruiz, 5, 3
Regina y Paula Cantú, 2, 8
Tía Lupita, 1, 1`;

export function GuestPassesPage({ invitation }: { invitation: XvContent }) {
  const celebrant = toCelebrant(invitation);

  return (
    <GuestPasses
      themeClassName="theme-xv-cristal"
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
