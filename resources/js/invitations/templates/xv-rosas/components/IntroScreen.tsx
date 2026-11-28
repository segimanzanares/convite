import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { FallingPetals, Garland, Rose } from './RosasArt';

interface IntroScreenProps {
  firstName: string;
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 1800;

/**
 * The first screen: a rosebud between two garlands over the first name. "Abrir la rosa" (the visitor's tap that lets
 * the music start) makes it bloom, petals start falling and the screen fades into the invitation.
 */
export function IntroScreen({ firstName, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rosas-intro-title"
      className={cn(
        'ros-blush fixed inset-0 z-[3000] flex flex-col items-center justify-center overflow-hidden px-6 text-center transition-opacity delay-[1200ms] duration-500',
        isOpen && 'is-open opacity-0',
      )}
    >
      {isOpen && <FallingPetals />}
      <Garland className="absolute top-0 left-0 w-40 sm:w-56" />
      <Garland className="absolute right-0 bottom-0 w-40 -scale-100 sm:w-56" wait={0.4} />
      <div className="ros-bud">
        <Rose className="w-[min(200px,50vw)]" />
      </div>
      <p className="mt-6 text-xs font-semibold tracking-[0.35em] text-(--primary) uppercase">Mis XV años</p>
      <h1 id="rosas-intro-title" className="mt-2 font-abril text-[clamp(48px,13vw,76px)] leading-none">
        {firstName}
      </h1>
      {dateLabel && <p className="mt-3 text-sm text-(--muted-foreground)">{dateLabel}</p>}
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
        Abrir la rosa
      </button>
    </div>
  );
}
