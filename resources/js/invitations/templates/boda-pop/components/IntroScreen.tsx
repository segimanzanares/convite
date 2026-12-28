import type { CSSProperties } from 'react';
import { useIntro } from '../../../components/gender-reveal/useIntro';
import { cn } from '../../../components/ui/styles';
import { nameSize } from '../../../lib/nameSize';
import { Tile } from './PopArt';
import { tileAt } from './tiles';

interface IntroScreenProps {
  names: [string, string];
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 1300;
const COLUMNS = 8;
const ROWS = 12;

/** Seconds the tile waits before it goes: the farther from the middle of the wall, the later. */
function tileWait(index: number): string {
  const x = (index % COLUMNS) - (COLUMNS - 1) / 2;
  const y = Math.floor(index / COLUMNS) - (ROWS - 1) / 2;
  return `${(Math.hypot(x, y) * 0.09).toFixed(2)}s`;
}

/**
 * The first screen: a wall of dancing tiles around the names. "Que empiece" (the visitor's tap that lets the music
 * start) makes them spin away one after another, from the middle out.
 */
export function IntroScreen({ names, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="pop-intro-title" className={cn('fixed inset-0 z-[3000] flex items-center justify-center overflow-hidden', isOpen && 'is-open')}>
      {/* Square tiles that cover any screen: as wide as it needs to be for its rows to reach both edges */}
      <div className="absolute top-1/2 left-1/2 grid w-[max(100vw,68vh)] -translate-x-1/2 -translate-y-1/2 grid-cols-8" aria-hidden="true">
        {Array.from({ length: COLUMNS * ROWS }, (_, index) => (
          <div key={index} className="pop-tile" style={{ '--wait': tileWait(index) } as CSSProperties}>
            <Tile spec={tileAt(index * 4 + Math.floor(index / COLUMNS))} index={index} className="w-full" />
          </div>
        ))}
      </div>

      <div className={cn('relative w-[min(88vw,520px)] rounded-[2.5rem] bg-(--primary) px-6 py-10 text-center text-(--primary-foreground) transition-[transform,opacity] duration-300', isOpen && 'scale-75 opacity-0')}>
        <p className="text-lg font-bold">Lo decimos fuerte y claro:</p>
        <h1 id="pop-intro-title" className="mt-4 font-anybody leading-[0.92] font-black uppercase" style={{ fontSize: nameSize(names, { max: 84, width: 72, em: 0.8 }) }}>
          <span className="block">{names[0]}</span>
          <span className="block">& {names[1]}</span>
          <span className="sr-only"> se casan</span>
        </h1>
        <p className="mt-4 text-xl font-bold" aria-hidden="true">
          ¡se casan!
        </p>
        {dateLabel && <p className="mt-1 text-lg">{dateLabel}</p>}
        <button
          type="button"
          autoFocus
          disabled={isOpen}
          onClick={() => {
            open();
            onOpen?.();
          }}
          className="mt-7 cursor-pointer rounded-full bg-(--yellow) px-9 py-4 font-anybody text-lg font-black text-(--ink) uppercase transition-transform duration-200 outline-none hover:scale-105 focus-visible:ring-[4px] focus-visible:ring-white"
        >
          Que empiece
        </button>
      </div>
    </div>
  );
}
