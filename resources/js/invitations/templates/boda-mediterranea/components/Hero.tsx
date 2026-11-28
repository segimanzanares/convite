import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { LemonBranch, Sailboat, Sun, Waves } from './MediterraneaArt';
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
 * The opening screen as a coastal morning: a sun turning in the corner, a lemon branch swaying from the other, the
 * names in Italiana over the sky, the details as pills and the sea rolling along the bottom with a sailboat on it.
 */
export function Hero({ names, dayLabel, timeLabel, place }: HeroProps) {
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: place ?? '' },
  ].filter((fact) => fact.value);

  return (
    <header id="inicio" className="med-sky relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pt-24 pb-44 text-center sm:px-8">
      <Sun className="absolute top-8 left-6 w-24 sm:top-12 sm:left-12 sm:w-32" />
      <LemonBranch className="absolute -top-2 -right-4 w-44 sm:w-64" />
      <Sailboat className="absolute bottom-14 left-[12%] z-10 w-20 sm:w-24" />
      <Waves className="h-32" />

      <div className="relative max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.35em] text-(--primary) uppercase animate-[fadeUp_0.9s_0.2s_both]">
          Nos casamos frente al mar
        </p>
        <h1 className="mt-6 font-italiana text-[clamp(58px,13vw,136px)] leading-[0.95] animate-[fadeUp_0.9s_0.35s_both]">
          {names[0]}
          <span className="block">
            <Ampersand className="mr-4 text-[0.7em] text-(--primary)" />
            {names[1]}
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-pretty text-(--muted-foreground) animate-[fadeUp_0.9s_0.5s_both]">
          Sol, sal y la gente que más queremos. Ven a brindar con nosotros por el viaje más bonito de nuestras vidas.
        </p>
        {facts.length > 0 && (
          <ul className="mt-8 flex flex-wrap justify-center gap-2 animate-[fadeUp_0.9s_0.6s_both]">
            {facts.map(({ Icon, value }) => (
              <li key={value} className="inline-flex items-center gap-2 rounded-full border border-(--border) bg-(--card)/80 px-4 py-2 text-sm font-medium shadow-sm backdrop-blur-sm">
                <Icon className="size-4 text-(--primary)" aria-hidden="true" />
                {value}
              </li>
            ))}
          </ul>
        )}
        <a href="#rsvp" onClick={scrollToHash} className={buttonClass('default', 'lg', 'mt-9 rounded-full px-8 animate-[fadeUp_0.9s_0.7s_both]')}>
          Confirmar asistencia
        </a>
      </div>
    </header>
  );
}
