import { ArrowDown, CalendarDays, Clock, MapPin } from 'lucide-react';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { Branch, FallingLeaves, Wreath } from './BotanicaArt';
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
 * The opening screen on cream paper with leaves drifting down: the names in Gilda Display and the details on one side,
 * the couple's photo in an arched greenhouse window on the other, two eucalyptus branches growing around its corners.
 * Without a photo, the window holds a wreath.
 */
export function Hero({ names, photoUrl, dayLabel, timeLabel, place }: HeroProps) {
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: place ?? '' },
  ].filter((fact) => fact.value);

  return (
    <header id="inicio" className="bot-paper relative overflow-hidden px-5 pt-16 pb-20 sm:px-8 sm:pt-20 sm:pb-28">
      <FallingLeaves />
      <div className="relative mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-14">
        <div className="relative mx-auto w-[min(340px,80vw)] md:order-2 animate-[fadeUp_1s_0.2s_both]">
          <Branch className="absolute -bottom-10 -left-16 z-10 w-28 -rotate-[24deg] sm:w-32" />
          <Branch className="absolute -top-12 -right-14 z-10 w-24 rotate-[160deg] sm:w-28" wait={-2.5} />
          <div className="bot-arch relative aspect-[3/4] overflow-hidden border-[6px] border-(--card) bg-(--secondary) shadow-xl">
            {photoUrl ? (
              <img src={photoUrl} alt="" className="size-full object-cover object-[50%_30%]" />
            ) : (
              <div className="flex size-full items-center justify-center">
                <Wreath className="w-[78%]">
                  <span className="font-gilda text-5xl text-(--primary)">
                    {names[0].charAt(0)}
                    <Ampersand className="mx-1 text-2xl text-(--bloom)" />
                    {names[1].charAt(0)}
                  </span>
                </Wreath>
              </div>
            )}
          </div>
        </div>

        <div className="text-center md:text-left">
          <p className="text-xs font-semibold tracking-[0.35em] text-(--primary) uppercase animate-[fadeUp_0.9s_0.3s_both]">
            Entre flores y promesas
          </p>
          <h1 className="mt-5 font-gilda text-[clamp(54px,11vw,104px)] leading-[0.92] text-balance animate-[fadeUp_0.9s_0.4s_both]">
            {names[0]}
            <span className="block">
              <Ampersand className="mr-3 text-[0.6em] text-(--bloom)" />
              {names[1]}
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-pretty text-(--muted-foreground) md:mx-0 animate-[fadeUp_0.9s_0.5s_both]">
            Lo que sembramos con paciencia hoy florece. Queremos celebrarlo contigo, rodeados de verde y de las personas que
            más queremos.
          </p>
          {facts.length > 0 && (
            <ul className="mt-8 grid gap-3 text-sm font-medium sm:mx-auto sm:max-w-sm md:mx-0 animate-[fadeUp_0.9s_0.6s_both]">
              {facts.map(({ Icon, value }) => (
                <li key={value} className="flex items-center justify-center gap-3 md:justify-start">
                  <span className="flex size-9 items-center justify-center rounded-full bg-(--secondary) text-(--secondary-foreground)">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  {value}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-9 flex flex-wrap justify-center gap-2 md:justify-start animate-[fadeUp_0.9s_0.7s_both]">
            <a href="#rsvp" onClick={scrollToHash} className={buttonClass('default', 'lg', 'rounded-full px-7')}>
              Confirmar asistencia
            </a>
            <a href="#historia" onClick={scrollToHash} className={buttonClass('outline', 'lg', 'rounded-full')}>
              Conocer los detalles
              <ArrowDown aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
