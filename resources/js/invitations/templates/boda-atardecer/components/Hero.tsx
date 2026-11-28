import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { Pampas, SunsetScene } from './AtardecerArt';
import { Ampersand } from './Sections';

interface HeroProps {
  names: [string, string];
  photoUrl: string | null;
  /** e.g. "sábado 6 de noviembre de 2027". */
  dayLabel: string;
  /** e.g. "18:00 hrs". */
  timeLabel: string;
  /** The town of the first venue. */
  place?: string;
}

/**
 * The opening screen is the sunset itself: the names in Playfair italics over the sky and, below them, the couple's
 * photo as the sun sinking behind the hills while birds fly across, pampas grass swaying at both edges.
 */
export function Hero({ names, photoUrl, dayLabel, timeLabel, place }: HeroProps) {
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: place ?? '' },
  ].filter((fact) => fact.value);

  return (
    <header id="inicio" className="ata-sky relative flex min-h-[100svh] flex-col overflow-hidden">
      <SunsetScene photoUrl={photoUrl} className="absolute inset-x-0 bottom-0 h-[62%] w-full" />
      <Pampas className="absolute -bottom-2 -left-4 w-32 sm:w-44" />
      <Pampas className="absolute -right-4 -bottom-2 w-28 -scale-x-100 sm:w-40" wait={-2.5} />

      <div className="relative mx-auto max-w-3xl px-5 pt-20 text-center sm:pt-24">
        <p className="text-xs font-semibold tracking-[0.35em] text-(--foreground)/70 uppercase animate-[fadeUp_0.9s_0.2s_both]">
          Nos casamos al caer el sol
        </p>
        <h1 className="mt-5 font-playfair text-[clamp(54px,12vw,120px)] leading-[0.95] italic animate-[fadeUp_0.9s_0.35s_both]">
          {names[0]} <Ampersand className="text-[0.75em] text-(--primary)" /> {names[1]}
        </h1>
        {facts.length > 0 && (
          <ul className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-(--foreground)/85 animate-[fadeUp_0.9s_0.5s_both]">
            {facts.map(({ Icon, value }) => (
              <li key={value} className="inline-flex items-center gap-2">
                <Icon className="size-4 text-(--primary)" aria-hidden="true" />
                {value}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-2 animate-[fadeUp_0.9s_0.6s_both]">
          <a href="#rsvp" onClick={scrollToHash} className={buttonClass('default', 'lg', 'rounded-full px-8')}>
            Confirmar asistencia
          </a>
          <a href="#historia" onClick={scrollToHash} className={buttonClass('outline', 'lg', 'rounded-full border-(--foreground)/20 bg-(--card)/50 backdrop-blur-sm')}>
            Ver los detalles
          </a>
        </div>
      </div>
    </header>
  );
}
