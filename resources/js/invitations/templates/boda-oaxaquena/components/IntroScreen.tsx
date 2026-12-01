import { PartyPopper } from 'lucide-react';
import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { Fireworks, Marmota, PapelPicado, Stars } from './OaxacaArt';
import { Ampersand } from './Sections';

interface IntroScreenProps {
  names: [string, string];
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 2300;

const OPENING_BURSTS = [
  { x: 20, y: 20, size: 120, color: 'var(--rosa)', wait: -1.2, every: 2.4 },
  { x: 78, y: 16, size: 140, color: 'var(--marigold)', wait: -0.9, every: 2.4 },
  { x: 50, y: 34, size: 160, color: 'var(--turquesa)', wait: -0.6, every: 2.4 },
  { x: 14, y: 52, size: 100, color: 'var(--morado)', wait: -0.4, every: 2.4 },
  { x: 86, y: 48, size: 110, color: 'var(--verde)', wait: -0.2, every: 2.4 },
];

/**
 * The first screen: the calenda at night, papel picado overhead and a marmota twirling under the names.
 * "¡Que empiece la calenda!" (the visitor's tap that lets the music start) sets off a round of cohetes before the
 * screen fades into the invitation.
 */
export function IntroScreen({ names, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="oaxaquena-intro-title"
      className={cn(
        'ui-dark oax-night fixed inset-0 z-[3000] flex flex-col items-center overflow-hidden px-6 pt-[15vh] text-center transition-opacity delay-[1500ms] duration-700',
        isOpen && 'opacity-0',
      )}
    >
      <PapelPicado className="absolute inset-x-0 top-0 h-16 w-full" />
      <Stars />
      {isOpen && <Fireworks bursts={OPENING_BURSTS} />}

      <p className="relative text-xs font-bold tracking-[0.35em] text-(--primary) uppercase">Estás invitado a la calenda de</p>
      <h1 id="oaxaquena-intro-title" className="relative mt-4 font-sansita text-[clamp(44px,12vw,72px)] leading-[1.05] font-bold">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </h1>
      {dateLabel && <p className="relative mt-2 text-sm font-semibold text-(--muted-foreground)">{dateLabel}</p>}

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
        <PartyPopper aria-hidden="true" />
        ¡Que empiece la calenda!
      </button>

      <Marmota className={cn('absolute -bottom-16 left-1/2 h-[46vh] w-auto -translate-x-1/2 transition-transform duration-[1400ms]', isOpen && '-translate-y-[30vh]')} />
    </div>
  );
}
