import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { Calle, China, Fireworks, Marmota, Mono, PapelPicado } from './OaxacaArt';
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

const DAY_BURSTS = [
  { x: 10, y: 30, size: 64, color: 'var(--rosa)', wait: 0 },
  { x: 90, y: 22, size: 76, color: 'var(--turquesa)', wait: -1.8 },
  { x: 80, y: 70, size: 50, color: 'var(--marigold)', wait: -3 },
  { x: 18, y: 76, size: 54, color: 'var(--morado)', wait: -0.9 },
];

/**
 * The opening screen is the calenda coming down a street of Oaxaca: papel picado overhead and cohetes bursting around
 * the names, and below them, before the colored façades and the church of green cantera, the monos of the bride and
 * the groom dancing around a twirling marmota, with two chinas oaxaqueñas on wider screens.
 */
export function Hero({ names, dayLabel, timeLabel, place }: HeroProps) {
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: place ?? '' },
  ].filter((fact) => fact.value);

  return (
    <header id="inicio" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <PapelPicado className="absolute inset-x-0 top-0 h-16 w-full sm:h-20" />
      <PapelPicado className="absolute inset-x-0 top-12 h-14 w-full opacity-90 sm:top-16 sm:h-16" offset={3} count={11} />
      <Fireworks className="top-24 bottom-[45%]" bursts={DAY_BURSTS} />

      <div className="relative mx-auto max-w-3xl px-5 pt-32 text-center sm:pt-40">
        <p className="text-xs font-bold tracking-[0.35em] text-(--primary) uppercase animate-[fadeUp_0.9s_0.2s_both]">¡Ya llegó la calenda!</p>
        <h1 className="mt-4 font-sansita text-[clamp(54px,13vw,118px)] leading-[1.02] font-bold animate-[fadeUp_0.9s_0.35s_both]">
          {names[0]} <Ampersand className="text-[0.8em] text-(--primary)" /> {names[1]}
        </h1>
        <p className="mt-3 font-yeseva text-xl text-(--foreground-soft) animate-[fadeUp_0.9s_0.45s_both] sm:text-2xl">se casan y te invitan a la fiesta</p>
        {facts.length > 0 && (
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-(--foreground)/85 animate-[fadeUp_0.9s_0.5s_both]">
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
          <a href="#historia" onClick={scrollToHash} className={buttonClass('outline', 'lg', 'rounded-full')}>
            Ver los detalles
          </a>
        </div>
      </div>

      <div className="relative mt-12 h-[44svh] min-h-80 sm:mt-auto sm:h-[50svh]">
        <Calle className="absolute inset-0 size-full" />
        <div className="absolute inset-x-0 bottom-[2%] flex h-[96%] items-end justify-center">
          <China className="h-[64%] w-auto max-sm:hidden" wait={-0.4} />
          <Mono variant="bride" className="relative z-10 h-[72%] w-auto" />
          <Marmota className="-mx-8 h-full w-auto sm:-mx-4" />
          <Mono variant="groom" className="relative z-10 h-[72%] w-auto" wait={-0.8} />
          <China className="h-[64%] w-auto max-sm:hidden" wait={-1.1} skirt="var(--morado)" />
        </div>
      </div>
    </header>
  );
}
