import { PrintCard } from '../../components/print-card/PrintCard';
import { initials, toCouple } from '../../lib/eventContent';
import type { WeddingContent } from '../../types/invitation';
import './theme.css';
import './print.css';

export function PrintCardPage({ invitation }: { invitation: WeddingContent }) {
  const couple = toCouple(invitation);
  const { dressCode } = invitation;

  return (
    <PrintCard
      themeClassName="theme-boda-hilo"
      documentTitle={`Tarjeta — ${couple.names[0]} & ${couple.names[1]}`}
      front={{
        eyebrow: 'Un hilo nos trajo hasta aquí',
        names: couple.names,
        subtitle: 'nos casamos',
        message:
          invitation.message ||
          'Dicen que un hilo rojo une a quienes están destinados a encontrarse. Queremos hacerle el nudo más bonito, y que tú estés ahí para verlo.',
        dateLabel: couple.dateLabel,
        place: invitation.venues[0]?.addressLines.at(-1),
        signature: couple.families,
      }}
      back={{
        monogram: initials(...couple.names),
        events: invitation.venues.map((venue) => ({
          label: venue.tag,
          title: venue.name,
          lines: venue.addressLines,
          time: venue.time,
        })),
        dressCode: dressCode
          ? {
              title: dressCode.type,
              note: dressCode.reservedColor
                ? `Un favor: el color ${dressCode.reservedColor.name} ${dressCode.reservedColor.description}`
                : undefined,
              swatches: invitation.swatches,
            }
          : undefined,
        rsvpDeadlineLabel: couple.rsvpDeadlineLabel,
      }}
    />
  );
}

export default PrintCardPage;
