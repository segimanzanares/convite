import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { Gulls, Palm, Sea, Shore, Sun, WaveEdge } from './PlayaArt';
import { Ampersand } from './Sections';

interface HeroProps {
  names: [string, string];
  /** e.g. "sábado 6 de noviembre de 2027". */
  dayLabel: string;
  /** e.g. "18:00 hrs". */
  timeLabel: string;
  /** The town of the first venue. */
  place?: string;
}

/**
 * The opening screen is the shore itself: the names in Satisfy under gliding gulls and, below them, a glowing sun over
 * the sea rolling in, its foam lapping the sand where two trails of footprints meet in a heart, between two palms.
 */
export function Hero({ names, dayLabel, timeLabel, place }: HeroProps) {
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: place ?? '' },
  ].filter((fact) => fact.value);

  return (
    <header id="inicio" className="pla-sky relative flex min-h-[100svh] flex-col overflow-hidden">
      <Gulls className="absolute inset-x-0 top-16 h-32 w-full sm:top-24 sm:h-40" />

      <div className="relative mx-auto max-w-3xl px-5 pt-20 text-center sm:pt-24">
        <p className="text-xs font-extrabold tracking-[0.35em] text-(--foreground)/70 uppercase animate-[fadeUp_0.9s_0.2s_both]">
          Nos casamos frente al mar
        </p>
        <h1 className="mt-4 font-satisfy text-[clamp(58px,14vw,128px)] leading-[1.05] animate-[fadeUp_0.9s_0.35s_both]">
          {names[0]} <Ampersand className="text-[0.8em] text-(--primary)" /> {names[1]}
        </h1>
        {facts.length > 0 && (
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-bold text-(--foreground)/85 animate-[fadeUp_0.9s_0.5s_both]">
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
          <a href="#historia" onClick={scrollToHash} className={buttonClass('outline', 'lg', 'rounded-full border-(--foreground)/15 bg-(--card)/60 backdrop-blur-sm')}>
            Ver los detalles
          </a>
        </div>
      </div>

      <div className="relative mt-auto h-[40svh] min-h-64 pt-10">
        <Sun className="absolute -top-14 right-[16%] w-32 sm:-top-20 sm:right-[22%] sm:w-44" />
        <div className="relative h-[38%]">
          <Sea />
        </div>
        <Shore className="block h-[62%] w-full" />
        <Palm className="absolute bottom-[18%] -left-12 w-40 sm:-left-6 sm:w-60" />
        <Palm className="absolute -right-12 bottom-[24%] w-32 -scale-x-100 sm:-right-6 sm:w-48" wait={-3.5} />
        <WaveEdge className="absolute inset-x-0 -bottom-px text-(--background)" />
      </div>
    </header>
  );
}
