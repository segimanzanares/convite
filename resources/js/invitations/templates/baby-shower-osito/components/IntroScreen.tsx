import { Sun } from 'lucide-react';
import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { DriftingClouds, SleepyCradle } from './OsitoArt';

interface IntroScreenProps {
  names: string;
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 1600;

/**
 * The first screen: a teddy bear asleep in its cradle, "Z"s rising. "Despertar al osito" (the visitor's tap that lets
 * the music start) makes it open its eyes, sit up and wave, and the screen fades into the invitation.
 */
export function IntroScreen({ names, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="osito-shower-intro-title"
      className={cn(
        'fixed inset-0 z-[3000] flex flex-col items-center justify-center overflow-hidden px-6 text-center transition-opacity delay-[1000ms] duration-500',
        isOpen && 'is-open opacity-0',
      )}
      style={{ background: 'radial-gradient(circle at 50% 40%, var(--card), var(--muted) 55%, var(--accent))' }}
    >
      <DriftingClouds />
      <p className="relative font-fuzzy-bubbles text-2xl font-bold text-(--primary)">Shhh… alguien está tomando la siesta</p>
      <SleepyCradle className="relative mt-2 w-[min(260px,66vw)]" />
      <h1 id="osito-shower-intro-title" className="relative mt-4 font-fuzzy-bubbles text-[clamp(32px,8.5vw,48px)] leading-tight font-bold">
        {names}
      </h1>
      <p className="relative mx-auto mt-2 max-w-xs text-pretty text-(--muted-foreground)">
        Te invitamos a nuestro baby shower{dateLabel ? ` el ${dateLabel}` : ''}.
      </p>
      <button
        type="button"
        autoFocus
        disabled={isOpen}
        className={buttonClass('default', 'lg', 'relative mt-8 rounded-full px-8')}
        onClick={() => {
          open();
          onOpen?.();
        }}
      >
        <Sun aria-hidden="true" />
        Despertar al osito
      </button>
    </div>
  );
}
