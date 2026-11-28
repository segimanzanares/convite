import { PrintCard } from '../../components/print-card/PrintCard';
import { initials, toCelebrant } from '../../lib/eventContent';
import type { XvContent } from '../../types/invitation';
import './theme.css';
import './print.css';

export function PrintCardPage({ invitation }: { invitation: XvContent }) {
  const celebrant = toCelebrant(invitation);
  const { dressCode } = invitation;

  return (
    <PrintCard
      themeClassName="theme-xv-mariposas"
      documentTitle={`Tarjeta — XV años de ${celebrant.name}`}
      front={{
        eyebrow: 'Mis XV años',
        names: [celebrant.name],
        subtitle: 'te invito a volar conmigo',
        message:
          invitation.message ||
          'Como una mariposa que estrena sus alas, empiezo una nueva etapa. Me encantaría que me acompañaras a celebrarla.',
        dateLabel: celebrant.dateLabel,
        place: invitation.venues.at(-1)?.name,
        signature: celebrant.hosts,
      }}
      back={{
        monogram: invitation.monogram || initials(...celebrant.name.split(/\s+/).slice(0, 2)),
        events: invitation.venues.map((venue) => ({
          label: venue.tag,
          title: venue.name,
          lines: venue.addressLines,
          time: venue.time,
        })),
        dressCode: dressCode
          ? {
              title: `Vestimenta ${dressCode.type}`,
              note: dressCode.reservedColor
                ? `El color ${dressCode.reservedColor.name} ${dressCode.reservedColor.description}`
                : dressCode.description,
              swatches: invitation.swatches,
            }
          : undefined,
        rsvpDeadlineLabel: celebrant.rsvpDeadlineLabel,
      }}
    />
  );
}

export default PrintCardPage;
