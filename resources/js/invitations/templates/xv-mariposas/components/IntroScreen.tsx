import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { Butterfly } from './MariposasArt';

interface IntroScreenProps {
  firstName: string;
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 2000;

/**
 * The first screen: a butterfly resting with its wings folded over "Mis XV años". "Abrir las alas" (the visitor's
 * tap that lets the music start) opens its wings, it flies off and the screen fades into the invitation.
 */
export function IntroScreen({ firstName, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mariposas-intro-title"
      className={cn(
        'mar-sky fixed inset-0 z-[3000] flex flex-col items-center justify-center overflow-hidden bg-(--background) px-6 text-center transition-opacity delay-[1400ms] duration-500',
        isOpen && 'is-open opacity-0',
      )}
    >
      <div className="mar-takeoff mar-folded">
        <Butterfly className="w-[min(220px,56vw)]" />
      </div>
      <p className="mt-6 text-xs font-bold tracking-[0.35em] text-(--primary) uppercase">Mis XV años</p>
      <h1 id="mariposas-intro-title" className="mt-1 font-pinyon text-[clamp(56px,16vw,88px)] leading-tight">
        {firstName}
      </h1>
      {dateLabel && <p className="text-sm text-(--muted-foreground)">{dateLabel}</p>}
      <button
        type="button"
        autoFocus
        disabled={isOpen}
        className={buttonClass('default', 'lg', 'mt-8 rounded-full px-8')}
        onClick={() => {
          open();
          onOpen?.();
        }}
      >
        Abrir las alas
      </button>
    </div>
  );
}
