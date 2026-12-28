import type { CSSProperties } from 'react';
import { useIntro } from '../../../components/gender-reveal/useIntro';
import { cn } from '../../../components/ui/styles';
import { nameSize } from '../../../lib/nameSize';
import { Basting, SewingButton } from './HiloArt';

interface IntroScreenProps {
  names: [string, string];
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 1900;

/**
 * The first screen: two cloths basted together with the thread, one for each name. Pulling the button that hangs from
 * it (the visitor's tap that lets the music start) undoes the stitches and the cloths part.
 */
export function IntroScreen({ names, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  const fontSize = nameSize(names, { max: 84, width: 72, em: 0.98 });

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="hilo-intro-title" className={cn('fixed inset-0 z-[3000] overflow-hidden', isOpen && 'is-open')}>
      <div className="hil-cloth hil-cloth-left absolute inset-y-0 left-0 w-1/2 bg-(--sky)" aria-hidden="true">
        <div className="hil-dots size-full opacity-60" style={{ '--print': 'var(--sky-deep)' } as CSSProperties} />
      </div>
      <div className="hil-cloth hil-cloth-right absolute inset-y-0 right-0 w-1/2 bg-(--lilac)" aria-hidden="true">
        <div className="hil-gingham size-full opacity-35" style={{ '--print': 'var(--lilac-deep)' } as CSSProperties} />
      </div>
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2" aria-hidden="true">
        <Basting />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
        <div
          className={cn(
            'hil-patch w-full max-w-xl -rotate-2 rounded-(--radius) bg-(--card) px-6 py-10 text-center shadow-xl transition-opacity duration-500 sm:px-10',
            isOpen && 'opacity-0',
          )}
        >
          <p className="font-semibold text-(--primary-deep)">Hay un hilo entre tú y nosotros</p>
          <h1 id="hilo-intro-title" className="mt-4 font-syne leading-[1.02] font-extrabold" style={{ fontSize }}>
            <span className="block">{names[0]}</span>
            <span className="block">
              <span className="text-(--primary)">&amp;</span> {names[1]}
            </span>
          </h1>
          {dateLabel && <p className="mt-4 font-medium text-(--muted-foreground)">{dateLabel}</p>}
        </div>

        <div className="hil-tug flex flex-col items-center">
          <span className="h-14 w-1 bg-(--primary)" aria-hidden="true" />
          <button
            type="button"
            autoFocus
            disabled={isOpen}
            onClick={() => {
              open();
              onOpen?.();
            }}
            className="group relative flex cursor-pointer flex-col items-center gap-3 rounded-(--radius) outline-none"
          >
            <SewingButton cloth={2} className="size-28 rounded-full drop-shadow-lg group-focus-visible:ring-[4px] group-focus-visible:ring-(--ring)" />
            <span className="rounded-full bg-(--primary) px-6 py-2.5 font-semibold text-(--primary-foreground)">Jala el botón</span>
          </button>
        </div>
      </div>
    </div>
  );
}
