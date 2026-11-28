import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { DecoDivider, DecoFrame, Sparkles, Sunburst } from './DecoArt';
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
 * The opening screen as the entrance to a gala: a gold sunburst unfolding from the bottom behind the couple's photo
 * in a stepped frame, the names in Poiret One, sparkles twinkling and a stepped frame drawing itself around it all.
 */
export function Hero({ names, photoUrl, dayLabel, timeLabel, place }: HeroProps) {
  const details = [capitalize(dayLabel), timeLabel, place].filter(Boolean);

  return (
    <header id="inicio" className="deco-glow relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center sm:px-10">
      <Sunburst className="absolute bottom-0 left-1/2 w-[min(900px,150vw)] -translate-x-1/2 opacity-35" />
      <Sparkles />
      <DecoFrame className="m-3 sm:m-6" />

      <div className="relative max-w-3xl">
        {photoUrl && (
          <div className="deco-step mx-auto mb-8 w-[min(200px,48vw)] bg-(--gold) p-1.5 animate-[fadeUp_1s_0.2s_both]">
            <img src={photoUrl} alt="" className="deco-step aspect-[4/5] w-full object-cover object-[50%_30%]" />
          </div>
        )}
        <p className="text-xs font-semibold tracking-[0.45em] text-(--primary) uppercase animate-[fadeUp_0.9s_0.3s_both]">Una noche de gala</p>
        <h1 className="mt-6 font-poiret text-[clamp(52px,12vw,124px)] leading-[0.95] animate-[fadeUp_0.9s_0.45s_both]">
          {names[0]}
          <Ampersand className="mx-3 inline-block text-[0.6em] text-(--primary) max-sm:block" />
          {names[1]}
        </h1>
        <DecoDivider className="mx-auto mt-8 w-40 animate-[fadeUp_0.9s_0.55s_both]" />
        {details.length > 0 && (
          <p className="mt-6 text-sm font-semibold tracking-[0.25em] text-(--muted-foreground) uppercase animate-[fadeUp_0.9s_0.6s_both]">
            {details.join('  ·  ')}
          </p>
        )}
        <a href="#rsvp" onClick={scrollToHash} className={buttonClass('default', 'lg', 'mt-10 px-8 text-xs tracking-[0.25em] uppercase animate-[fadeUp_0.9s_0.7s_both]')}>
          Confirmar asistencia
        </a>
      </div>
    </header>
  );
}
