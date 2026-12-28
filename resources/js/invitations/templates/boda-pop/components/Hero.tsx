import { capitalize, cn } from '../../../components/ui/styles';
import { nameSize } from '../../../lib/nameSize';
import { scrollToHash } from '../../../utils/scrollToHash';
import { TileWall } from './PopArt';
import { PILL } from './Sections';

interface HeroProps {
  names: [string, string];
  /** e.g. "sábado 6 de noviembre de 2027". */
  dayLabel: string;
  /** e.g. "18:00 hrs". */
  timeLabel: string;
  /** The town of the first venue. */
  place?: string;
}

/** The poster: the names as large as the screen allows, one stretching while the other squeezes, over a wall of tiles. */
export function Hero({ names, dayLabel, timeLabel, place }: HeroProps) {
  const facts = [capitalize(dayLabel), timeLabel, place].filter(Boolean);
  const fontSize = nameSize(names, { max: 230, width: 90, em: 0.88 });

  return (
    <header id="inicio" className="flex min-h-[100svh] flex-col overflow-hidden bg-(--primary) text-(--primary-foreground)">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-12 sm:px-10">
        <p className="text-xl font-bold sm:text-2xl">¡Nos casamos y hay que gritarlo!</p>
        <h1 className="mt-5 font-anybody leading-[0.86] font-black uppercase [contain:layout]" style={{ fontSize }}>
          <span className="pop-duet block whitespace-nowrap text-(--yellow)">{names[0]}</span>
          <span className="pop-duet pop-duet-second block text-right whitespace-nowrap">
            <span className="sr-only">y </span>
            {names[1]}
          </span>
        </h1>
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          {facts.length > 0 && (
            <p className="text-lg leading-snug font-bold sm:text-xl">
              {facts.map((fact) => (
                <span key={fact} className="block">
                  {fact}
                </span>
              ))}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <a href="#rsvp" onClick={scrollToHash} className={cn(PILL, 'bg-(--yellow) text-(--ink)')}>
              ¡Voy!
            </a>
            <a href="#historia" onClick={scrollToHash} className={cn(PILL, 'border-2 border-current')}>
              Cuéntame más
            </a>
          </div>
        </div>
      </div>
      <TileWall rows={3} wideRows={1} />
    </header>
  );
}
