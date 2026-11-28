import { Snowflake as SnowflakeIcon } from 'lucide-react';
import { useIntro } from '../../../components/gender-reveal/useIntro';
import { buttonClass, cn } from '../../../components/ui/styles';
import { Glints, Snowfall, Snowflake } from './CristalArt';

interface IntroScreenProps {
  firstName: string;
  dateLabel: string;
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

const CLOSE_MS = 1400;

/**
 * The first screen: frosted glass with snow falling and a big snowflake over the first name. "Abrir la invitación"
 * (the visitor's tap that lets the music start) spins the snowflake away and the frost thaws from the middle,
 * uncovering the invitation.
 */
export function IntroScreen({ firstName, dateLabel, onOpen, onOpened }: IntroScreenProps) {
  const { isOpen, isHidden, open } = useIntro(CLOSE_MS, onOpened);

  if (isHidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cristal-intro-title"
      className={cn('cri-thaw cri-frost fixed inset-0 z-[3000] flex flex-col items-center justify-center overflow-hidden bg-(--background) px-6 text-center', isOpen && 'is-open')}
    >
      <Snowfall />
      <Glints />
      <div className="cri-spin-out relative">
        <Snowflake className="w-[min(180px,46vw)] cri-spin text-(--ice-deep)" />
      </div>
      <p className="relative mt-8 text-xs font-semibold tracking-[0.4em] text-(--primary) uppercase">Mis XV años</p>
      <h1 id="cristal-intro-title" className="relative mt-3 font-tenor text-[clamp(44px,12vw,72px)] leading-none tracking-[0.08em] uppercase">
        {firstName}
      </h1>
      {dateLabel && <p className="relative mt-3 text-sm text-(--muted-foreground)">{dateLabel}</p>}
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
        <SnowflakeIcon aria-hidden="true" />
        Abrir la invitación
      </button>
    </div>
  );
}
