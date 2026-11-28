import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { Ampersand } from './Sections';
import { Sailboat, Sun, TilePattern, Waves } from './MediterraneaArt';

interface IntroScreenProps {
  names: [string, string];
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 1900;

/**
 * The first screen: two cobalt shutters closed over the sea, an azulejo-framed plaque with the names on them.
 * "Abrir las ventanas" (the visitor's tap that lets the music start) swings the shutters open onto the sun, the waves
 * and a sailboat, and the screen fades into the invitation.
 */
export function IntroScreen({ names, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mediterranea-intro-title"
      className={cn('fixed inset-0 z-[3000] overflow-hidden transition-opacity delay-[1300ms] duration-500', isOpen && 'is-open opacity-0')}
    >
      <div className="med-sky absolute inset-0" aria-hidden="true">
        <Sun className="absolute top-[14%] left-1/2 w-32 -translate-x-1/2" />
        <Sailboat className="absolute bottom-16 left-[18%] w-24" />
        <Waves className="h-28" />
      </div>

      <div className="med-shutter med-shutter-left med-louvers absolute inset-y-0 left-0 w-1/2 origin-left border-r-4 border-(--tile-ground)/70" aria-hidden="true" />
      <div className="med-shutter med-shutter-right med-louvers absolute inset-y-0 right-0 w-1/2 origin-right border-l-4 border-(--tile-ground)/70" aria-hidden="true" />

      <div className="med-plaque absolute inset-0 flex items-center justify-center px-6">
        <div className="relative w-full max-w-sm overflow-hidden rounded-(--radius) p-3 shadow-2xl">
          <TilePattern size={40} />
          <div className="relative rounded-[calc(var(--radius)-4px)] bg-(--card) px-6 py-9 text-center">
            <p className="text-xs font-semibold tracking-[0.3em] text-(--primary) uppercase">Con vista al mar</p>
            <h1 id="mediterranea-intro-title" className="mt-4 font-italiana text-[clamp(36px,10vw,50px)] leading-[1.05]">
              {names[0]}
              <Ampersand className="mx-2 text-(--primary)" />
              {names[1]}
            </h1>
            {dateLabel && <p className="mt-3 text-sm text-(--muted-foreground)">{dateLabel}</p>}
            <button
              type="button"
              autoFocus
              disabled={isOpen}
              className={buttonClass('default', 'lg', 'mt-7 w-full rounded-full')}
              onClick={() => {
                open();
                onOpen?.();
              }}
            >
              Abrir las ventanas
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
