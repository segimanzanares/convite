import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { DecoDivider, DecoFrame, Sunburst } from './DecoArt';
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
 * The first screen: two emerald doors laced with gold chevrons, a framed plaque with the names on them. "Abrir las
 * puertas" (the visitor's tap that lets the music start) slides them apart onto a sunburst and the screen fades into
 * the invitation.
 */
export function IntroScreen({ names, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deco-intro-title"
      className={cn('fixed inset-0 z-[3000] overflow-hidden bg-(--background) transition-opacity delay-[1300ms] duration-500', isOpen && 'is-open opacity-0')}
    >
      <div className="deco-glow absolute inset-0 flex items-end justify-center" aria-hidden="true">
        <Sunburst className="w-[min(640px,120vw)]" />
      </div>

      <div className="ui-dark deco-door deco-door-left deco-doors absolute inset-y-0 left-0 w-1/2 border-r-2 border-(--gold)" aria-hidden="true" />
      <div className="ui-dark deco-door deco-door-right deco-doors absolute inset-y-0 right-0 w-1/2 border-l-2 border-(--gold)" aria-hidden="true" />

      <div className="deco-plaque absolute inset-0 flex items-center justify-center px-6">
        <div className="ui-dark relative w-full max-w-sm px-10 py-14 text-center shadow-2xl">
          <DecoFrame />
          <p className="text-xs font-semibold tracking-[0.4em] text-(--primary) uppercase">Una noche de gala</p>
          <h1 id="deco-intro-title" className="mt-6 font-poiret text-[clamp(38px,10vw,52px)] leading-[1.05]">
            {names[0]}
            <Ampersand className="block text-(--primary)" />
            {names[1]}
          </h1>
          <DecoDivider className="mx-auto mt-6 w-32" />
          {dateLabel && <p className="mt-4 text-xs tracking-[0.3em] text-(--muted-foreground) uppercase">{dateLabel}</p>}
          <button
            type="button"
            autoFocus
            disabled={isOpen}
            className={buttonClass('default', 'lg', 'relative mt-8 w-full text-xs tracking-[0.25em] uppercase')}
            onClick={() => {
              open();
              onOpen?.();
            }}
          >
            Abrir las puertas
          </button>
        </div>
      </div>
    </div>
  );
}
