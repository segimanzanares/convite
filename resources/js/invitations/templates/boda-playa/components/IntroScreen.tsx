import { MailOpen } from 'lucide-react';
import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { MessageBottle, Sea, WaveEdge } from './PlayaArt';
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
 * The first screen: a message in a bottle rocking on the sand, the sea rolling along the top. "Abrir el mensaje" (the
 * visitor's tap that lets the music start) sends a wave washing down over the sand, which then fades into the
 * invitation.
 */
export function IntroScreen({ names, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="playa-intro-title"
      className={cn(
        'fixed inset-0 z-[3000] flex flex-col items-center overflow-hidden bg-(--sand) px-6 pt-[24vh] text-center transition-opacity delay-[1100ms] duration-700',
        isOpen && 'is-open opacity-0',
      )}
    >
      <p className="text-xs font-extrabold tracking-[0.35em] text-(--foreground)/70 uppercase">Un mensaje llegó a la orilla</p>
      <h1 id="playa-intro-title" className="mt-4 font-satisfy text-[clamp(46px,12vw,72px)] leading-[1.1]">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </h1>
      {dateLabel && <p className="mt-2 text-sm font-bold text-(--foreground)/75">{dateLabel}</p>}

      <MessageBottle className="mt-6 w-[min(64vw,260px)]" />

      <button
        type="button"
        autoFocus
        disabled={isOpen}
        className={buttonClass('default', 'lg', 'relative z-20 mt-6 rounded-full px-8')}
        onClick={() => {
          open();
          onOpen?.();
        }}
      >
        <MailOpen aria-hidden="true" />
        Abrir el mensaje
      </button>

      <div className="absolute inset-x-0 top-0" aria-hidden="true">
        <div className="relative h-[16vh] bg-(--sea-deep)">
          <Sea />
        </div>
        <WaveEdge className="rotate-180 text-(--sea-light)" />
      </div>

      <div className="pla-intro-wave absolute inset-x-0 top-0 z-30" aria-hidden="true">
        <div className="h-[110vh] bg-(--sea-light)" />
        <WaveEdge className="-mt-px h-14! rotate-180 text-(--sea-light) sm:h-20!" />
      </div>
    </div>
  );
}
