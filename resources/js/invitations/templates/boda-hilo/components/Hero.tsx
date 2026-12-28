import { buttonClass, capitalize } from '../../../components/ui/styles';
import { nameSize } from '../../../lib/nameSize';
import { scrollToHash } from '../../../utils/scrollToHash';
import { ButtonsAndHeart } from './HiloArt';

interface HeroProps {
  names: [string, string];
  /** e.g. "sábado 6 de noviembre de 2027". */
  dayLabel: string;
  /** e.g. "18:00 hrs". */
  timeLabel: string;
  /** The town of the first venue. */
  place?: string;
}

/** The opening screen: the names in Syne, and under them the thread that joins two buttons drawing a heart. */
export function Hero({ names, dayLabel, timeLabel, place }: HeroProps) {
  const facts = [capitalize(dayLabel), timeLabel, place].filter(Boolean);
  const fontSize = nameSize(names, { max: 160, width: 90, em: 0.98 });

  return (
    <header id="inicio" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-5 py-16 text-center">
      <p className="text-lg font-semibold text-balance text-(--primary-deep) sm:text-xl">Nos casamos, y este hilo llega hasta ti</p>
      <h1 className="mx-auto mt-6 font-syne leading-[0.98] font-extrabold tracking-tight" style={{ fontSize }}>
        <span className="block sm:-translate-x-[0.35em]">{names[0]}</span>
        <span className="block sm:translate-x-[0.35em]">
          <span className="text-(--primary)">&amp;</span> {names[1]}
        </span>
      </h1>
      <ButtonsAndHeart className="mx-auto mt-8 w-[min(100%,680px)]" />
      {facts.length > 0 && (
        <p className="mx-auto mt-6 flex max-w-2xl flex-col gap-1 text-lg font-medium sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6">
          {facts.map((fact) => (
            <span key={fact}>{fact}</span>
          ))}
        </p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a href="#rsvp" onClick={scrollToHash} className={buttonClass('default', 'lg', 'rounded-full px-8 text-base')}>
          Confirmar asistencia
        </a>
        <a href="#historia" onClick={scrollToHash} className={buttonClass('outline', 'lg', 'rounded-full bg-(--card) px-8 text-base')}>
          Seguir el hilo
        </a>
      </div>
    </header>
  );
}
