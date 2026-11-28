import { Sprout as SproutIcon } from 'lucide-react';
import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { Ampersand } from './Sections';
import { Branch, Wreath } from './BotanicaArt';

interface IntroScreenProps {
  names: [string, string];
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 1300;

/**
 * The first screen: the couple's initials inside a wreath that grows around them, between two swaying branches.
 * "Abrir la invitación" (the visitor's tap that lets the music start) scatters the wreath and fades the screen.
 */
export function IntroScreen({ names, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="botanica-intro-title"
      className={cn(
        'bot-paper fixed inset-0 z-[3000] flex flex-col items-center justify-center overflow-hidden bg-(--background) px-6 text-center transition-opacity delay-500 duration-700',
        isOpen && 'is-open opacity-0',
      )}
    >
      <Branch className="absolute -bottom-6 -left-10 w-36 rotate-[18deg] sm:w-48" />
      <Branch className="absolute -top-10 -right-8 w-32 rotate-[200deg] sm:w-44" wait={-3} />

      <div className="bot-scatter relative">
        <Wreath className="mx-auto size-[min(260px,68vw)]">
          <span className="font-gilda text-[clamp(44px,12vw,64px)] leading-none text-(--primary)">
            {names[0].charAt(0)}
            <Ampersand className="mx-1 text-[0.55em] text-(--bloom)" />
            {names[1].charAt(0)}
          </span>
        </Wreath>
      </div>
      <p className="relative mt-2 text-xs font-semibold tracking-[0.35em] text-(--muted-foreground) uppercase animate-[fadeUp_0.9s_0.6s_both]">
        Nos casamos
      </p>
      <h1 id="botanica-intro-title" className="relative mt-3 font-gilda text-[clamp(34px,9vw,52px)] leading-tight animate-[fadeUp_0.9s_0.75s_both]">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </h1>
      {dateLabel && <p className="relative mt-2 text-sm text-(--muted-foreground) animate-[fadeUp_0.9s_0.9s_both]">{dateLabel}</p>}
      <button
        type="button"
        autoFocus
        disabled={isOpen}
        className={buttonClass('default', 'lg', 'relative mt-8 rounded-full px-8 animate-[fadeUp_0.9s_1.05s_both]')}
        onClick={() => {
          open();
          onOpen?.();
        }}
      >
        <SproutIcon aria-hidden="true" />
        Abrir la invitación
      </button>
    </div>
  );
}
