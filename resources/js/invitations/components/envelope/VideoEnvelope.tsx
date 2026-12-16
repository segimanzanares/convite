import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../ui/styles';

interface VideoEnvelopeProps {
  /** The envelope opening (portrait, about 9:16, no text, no blank edges): its first frame shows the envelope closed. */
  src: string;
  /** That first frame, shown at once while the video loads. */
  poster: string;
  /** Who the invitation is from, read out by screen readers. */
  ariaName: string;
  /** Laid over the closed envelope (names, date); it fades out as the envelope opens. */
  children?: ReactNode;
  /** Where the light bursts from, in % of the screen (the envelope's mouth, as the video is framed). */
  burstAt?: { x: number; y: number };
  /** How long before the video ends the light starts to bloom, in seconds. */
  bloomLead?: number;
  /** Fires on the visitor's tap, so the music may start. */
  onOpen?: () => void;
  /** Fires once the screen has gone and page scroll is unlocked. */
  onOpened?: () => void;
}

/** How long the light takes to cover the screen, and then to fade into the invitation. */
const BLOOM_MS = 900;
const REVEAL_MS = 1100;

type Stage = 'closed' | 'playing' | 'bloom' | 'reveal' | 'gone';

/**
 * The first screen as a video: an envelope that stays closed until the visitor taps it, then plays its opening; near
 * its end a light bursts from the envelope's mouth, fills the screen and fades into the invitation. The video stands
 * as a portrait column over the paper's tone (`--envelope-bg`) on wide screens. When the video
 * cannot play (an error, a stalled download, or the visitor asked for reduced motion) the tap goes straight to the
 * light.
 */
export function VideoEnvelope({ src, poster, ariaName, children, burstAt = { x: 50, y: 56 }, bloomLead = 0.8, onOpen, onOpened }: VideoEnvelopeProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stage, setStage] = useState<Stage>('closed');

  useEffect(() => {
    document.body.style.overflow = stage === 'gone' ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [stage]);

  useEffect(() => {
    if (stage === 'bloom') {
      const timer = window.setTimeout(() => setStage('reveal'), BLOOM_MS);
      return () => window.clearTimeout(timer);
    }
    if (stage === 'reveal') {
      const timer = window.setTimeout(() => setStage('gone'), REVEAL_MS);
      return () => window.clearTimeout(timer);
    }
  }, [stage]);

  useEffect(() => {
    if (stage === 'gone') onOpened?.();
  }, [stage, onOpened]);

  // A video that stalls must not keep the invitation locked: give it its length plus a margin.
  useEffect(() => {
    if (stage !== 'playing') return;
    const video = videoRef.current;
    const seconds = video && Number.isFinite(video.duration) ? video.duration : 6;
    const timer = window.setTimeout(() => setStage((current) => (current === 'playing' ? 'bloom' : current)), (seconds + 2) * 1000);
    return () => window.clearTimeout(timer);
  }, [stage]);

  if (stage === 'gone') return null;

  const bloom = () => setStage((current) => (current === 'closed' || current === 'playing' ? 'bloom' : current));

  const open = () => {
    if (stage !== 'closed') return;
    onOpen?.();
    const video = videoRef.current;
    if (!video || video.error || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bloom();
      return;
    }
    setStage('playing');
    video.play().catch(bloom);
  };

  const isOpening = stage !== 'closed';
  const isBright = stage === 'bloom' || stage === 'reveal';

  return (
    <div
      className={cn('fixed inset-0 z-[3000] overflow-hidden', stage === 'reveal' ? 'bg-transparent' : 'bg-(--envelope-bg,#dcc5b9)')}
      aria-hidden={isOpening}
    >
      {stage !== 'reveal' && (
        <>
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            className="absolute top-0 left-1/2 aspect-[9/16] h-full max-w-none -translate-x-1/2 object-cover max-sm:w-full sm:shadow-[0_30px_80px_rgb(0_0_0/0.18)]"
            onTimeUpdate={(event) => {
              const video = event.currentTarget;
              if (video.duration && video.currentTime >= video.duration - bloomLead) bloom();
            }}
            onEnded={bloom}
            onError={() => stage === 'playing' && bloom()}
          />
        </>
      )}

      <button
        type="button"
        autoFocus
        disabled={isOpening}
        onClick={open}
        aria-label={`Abrir la invitación de ${ariaName}`}
        className="absolute inset-0 z-[1] flex size-full cursor-pointer flex-col items-center justify-end border-none bg-transparent p-0 pb-[12svh] outline-none disabled:cursor-default focus-visible:[&>span:last-child]:underline"
      >
        <span className={cn('flex flex-col items-center px-6 text-center transition-opacity duration-500', isOpening ? 'opacity-0' : 'animate-[fadeUp_1s_0.3s_both]')}>
          {children}
        </span>
        <span
          className={cn(
            'mt-6 text-[11px] font-semibold tracking-[0.35em] text-(--envelope-ink,#7a4f4a) uppercase transition-opacity duration-300',
            isOpening ? 'opacity-0' : 'animate-[envelopeHintPulse_2.2s_ease-in-out_infinite] opacity-90',
          )}
        >
          Toca el sobre para abrir
        </span>
      </button>

      {/* The light: a soft glow grows from the envelope's mouth while the screen whitens behind it, then both fade away. */}
      <span
        className={cn(
          'pointer-events-none absolute inset-0 z-[2] overflow-hidden',
          stage === 'reveal' && 'opacity-0 transition-opacity duration-[1100ms] ease-out',
        )}
        aria-hidden="true"
      >
        <span
          className={cn(
            'absolute inset-0 bg-(--envelope-glow,#fbf1eb) transition-opacity delay-[400ms] duration-500 ease-in',
            isBright ? 'opacity-100' : 'opacity-0',
          )}
        />
        <span
          className={cn(
            'absolute size-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,#fff,#fffaf3_45%,transparent)]',
            'transition-[scale] duration-[900ms] ease-in',
            isBright ? 'scale-[4.5]' : 'scale-0',
          )}
          style={{ left: `${burstAt.x}%`, top: `${burstAt.y}%` }}
        />
      </span>
    </div>
  );
}
