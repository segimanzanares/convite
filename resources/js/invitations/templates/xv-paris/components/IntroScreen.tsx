import { Heart } from 'lucide-react';
import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { Balloon } from './ParisArt';

interface IntroScreenProps {
  firstName: string;
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 2200;

/**
 * The first screen: an airmail envelope from Paris, sealed with a heart, while balloons float by. "Abrir el sobre"
 * (the visitor's tap that lets the music start) breaks the seal, opens the flap, the card with the first name rises
 * and the screen fades into the invitation.
 */
export function IntroScreen({ firstName, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paris-intro-title"
      className={cn(
        'par-sky fixed inset-0 z-[3000] flex flex-col items-center justify-center overflow-hidden bg-(--background) px-6 text-center transition-opacity delay-[1700ms] duration-500',
        isOpen && 'is-open opacity-0',
      )}
    >
      <Balloon className="absolute top-[8%] left-[6%] w-14 sm:w-20" />
      <Balloon className="absolute top-[18%] right-[8%] w-10 sm:w-14" color={1} wait={-2} />
      <Balloon className="absolute bottom-[10%] left-[14%] w-9 sm:w-12" color={2} wait={-4} />

      <p className="text-xs font-bold tracking-[0.35em] text-(--primary) uppercase">Par avion · Mis XV años</p>
      <div className="relative mt-24 aspect-[1.6] w-[min(340px,84vw)]">
        <div className="par-airmail absolute inset-0 z-0 rounded-md p-1.5 shadow-xl">
          <div className="size-full rounded-sm bg-(--secondary)" />
        </div>
        <div className="par-letter absolute inset-x-[8%] top-[8%] bottom-[8%] z-10 flex flex-col items-center justify-center rounded-sm bg-(--cream) shadow-md">
          <span className="text-[10px] font-bold tracking-[0.3em] text-(--muted-foreground) uppercase">Mis XV años</span>
          <h1 id="paris-intro-title" className="font-parisienne text-[clamp(40px,11vw,56px)] leading-tight text-(--primary)">
            {firstName}
          </h1>
        </div>
        <div className="absolute inset-1.5 z-20 rounded-sm bg-(--stripe)" style={{ clipPath: 'polygon(0 34%, 50% 66%, 100% 34%, 100% 100%, 0 100%)' }} />
        <div className="par-flap absolute inset-x-1.5 top-1.5 z-30 h-[64%] bg-(--balloon-a)" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
        <span className="par-seal absolute top-[58%] left-1/2 z-40 flex size-12 -translate-1/2 items-center justify-center rounded-full bg-(--primary) text-(--primary-foreground) shadow-md">
          <Heart className="size-5 fill-current" aria-hidden="true" />
        </span>
      </div>
      {dateLabel && <p className="mt-6 text-sm text-(--muted-foreground)">{dateLabel}</p>}
      <button
        type="button"
        autoFocus
        disabled={isOpen}
        className={buttonClass('default', 'lg', 'mt-6 rounded-full px-8')}
        onClick={() => {
          open();
          onOpen?.();
        }}
      >
        Abrir el sobre
      </button>
    </div>
  );
}
