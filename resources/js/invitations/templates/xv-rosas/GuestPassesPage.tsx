import { GuestPasses } from '../../components/print-card/GuestPasses';
import { toCelebrant } from '../../lib/eventContent';
import type { XvContent } from '../../types/invitation';
import './theme.css';
import './print.css';

const SAMPLE_GUESTS = `Familia Rangel Ponce, 4, 2
Ximena Bravo y acompañante, 2, 4
Mateo Escobar, 1, 4
Familia Lara Salas, 5, 3
Frida y Sofía Medina, 2, 6
Tía Carmen, 1, 1`;

export function GuestPassesPage({ invitation }: { invitation: XvContent }) {
  const celebrant = toCelebrant(invitation);

  return (
    <GuestPasses
      themeClassName="theme-xv-rosas"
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
