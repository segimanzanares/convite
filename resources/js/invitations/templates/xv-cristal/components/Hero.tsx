import { CalendarDays, Clock, MapPin } from 'lucide-react';
import type { XvPhoto } from '../../../components/xv/ArchPhoto';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { Chandelier, Glints, IceHexagon, Snowfall } from './CristalArt';

interface HeroProps {
  name: string;
  firstName: string;
  monogram: string;
  photo: XvPhoto | null;
  /** e.g. "sábado 6 de noviembre de 2027". */
  dayLabel: string;
  /** e.g. "19:00 hrs". */
  timeLabel: string;
  venueName?: string;
}

/**
 * The opening screen as a winter ballroom: a crystal chandelier sways over the photo, cut as a hexagon of ice, while
 * snow falls and sparkles glint; the first name in wide Tenor Sans capitals and the details as glass pills.
 */
export function Hero({ name, firstName, monogram, photo, dayLabel, timeLabel, venueName }: HeroProps) {
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: venueName ?? '' },
  ].filter((fact) => fact.value);

  return (
    <header id="inicio" className="cri-frost relative overflow-hidden px-5 pb-24 text-center sm:px-8">
      <Snowfall />
      <Glints />
      <Chandelier className="relative mx-auto w-40 sm:w-48" />
      <div className="relative mx-auto -mt-4 max-w-3xl">
        <IceHexagon className="mx-auto aspect-[0.866] w-[min(240px,62vw)] animate-[fadeUp_1s_0.2s_both]">
          {photo ? (
            <img src={photo.src} alt={photo.alt} className="size-full object-cover" style={photo.position ? { objectPosition: photo.position } : undefined} />
          ) : (
            <span className="flex size-full items-center justify-center bg-(--secondary) font-tenor text-6xl text-(--primary)">{monogram}</span>
          )}
        </IceHexagon>
        <p className="mt-8 text-xs font-semibold tracking-[0.45em] text-(--primary) uppercase animate-[fadeUp_0.9s_0.3s_both]">Mis XV años</p>
        <h1 className="mt-4 font-tenor text-[clamp(52px,13vw,120px)] leading-none tracking-[0.08em] uppercase animate-[fadeUp_0.9s_0.4s_both]">
          {firstName}
        </h1>
        <p className="mt-4 text-sm font-medium tracking-[0.3em] text-(--muted-foreground) uppercase animate-[fadeUp_0.9s_0.5s_both]">{name}</p>
        {facts.length > 0 && (
          <ul className="mt-8 flex flex-wrap justify-center gap-2 animate-[fadeUp_0.9s_0.6s_both]">
            {facts.map(({ Icon, value }) => (
              <li key={value} className="cri-glass inline-flex items-center gap-2 rounded-full border border-(--border) px-4 py-2 text-sm font-medium">
                <Icon className="size-4 text-(--primary)" aria-hidden="true" />
                {value}
              </li>
            ))}
          </ul>
        )}
        <a href="#confirmar" onClick={scrollToHash} className={buttonClass('default', 'lg', 'mt-9 rounded-full px-8 animate-[fadeUp_0.9s_0.7s_both]')}>
          Confirmar asistencia
        </a>
      </div>
    </header>
  );
}
