import { Sunset } from 'lucide-react';
import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { Pampas } from './AtardecerArt';
import { Ampersand } from './Sections';

interface IntroScreenProps {
  names: [string, string];
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 1900;

/**
 * The first screen: the names over a sunset sky, a big sun resting on the horizon between two tufts of pampas.
 * "Ver la invitación" (the visitor's tap that lets the music start) sets the sun behind the hills and the screen
 * fades into the invitation.
 */
export function IntroScreen({ names, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="atardecer-intro-title"
      className={cn(
        'ata-sky fixed inset-0 z-[3000] flex flex-col items-center overflow-hidden px-6 pt-[14vh] text-center transition-opacity delay-[1200ms] duration-700',
        isOpen && 'is-open opacity-0',
      )}
    >
      <p className="text-xs font-semibold tracking-[0.35em] text-(--foreground)/70 uppercase">Al caer el sol</p>
      <h1 id="atardecer-intro-title" className="mt-4 font-playfair text-[clamp(40px,11vw,64px)] leading-[1.02] italic">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </h1>
      {dateLabel && <p className="mt-3 text-sm font-medium text-(--foreground)/75">{dateLabel}</p>}
      <button
        type="button"
        autoFocus
        disabled={isOpen}
        className={buttonClass('default', 'lg', 'relative z-20 mt-8 rounded-full px-8')}
        onClick={() => {
          open();
          onOpen?.();
        }}
      >
        <Sunset aria-hidden="true" />
        Ver la invitación
      </button>

      <div className="absolute inset-x-0 bottom-0 h-[34vh]" aria-hidden="true">
        <div className="ata-intro-sun absolute -top-[min(30vw,150px)] left-1/2 size-[min(60vw,300px)] -translate-x-1/2">
          <div className="size-full rounded-full bg-(--sun) shadow-[0_0_120px_40px_var(--sun-glow)]" />
        </div>
        <div className="absolute inset-0 bg-(--hill-mid)" style={{ clipPath: 'polygon(0 18%, 30% 4%, 55% 14%, 80% 0, 100% 10%, 100% 100%, 0 100%)' }} />
        <div className="absolute inset-0 top-[30%] bg-(--hill-near)" style={{ clipPath: 'polygon(0 20%, 25% 8%, 60% 22%, 100% 6%, 100% 100%, 0 100%)' }} />
        <Pampas className="absolute bottom-0 -left-2 w-28 sm:w-36" />
        <Pampas className="absolute -right-2 bottom-0 w-24 -scale-x-100 sm:w-32" wait={-2} />
      </div>
    </div>
  );
}
