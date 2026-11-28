/*
 * Animated illustrations of the boda-atardecer template, drawn in its tokens (--sky-top, --sky-mid, --sky-low, --sun,
 * --sun-glow, --hill-far, --hill-mid, --hill-near, --pampas, --pampas-stem, --bird, --star): a desert sunset whose
 * sun (or the couple's photo, set in its place) glows and slowly sinks behind three ranges of hills while birds fly
 * across, pampas grass that sways, a half sun whose rays turn on the horizon and a night sky that twinkles. The motion
 * lives in this template's theme.css.
 */
import { useId, type CSSProperties } from 'react';
import { cn } from '../../../components/ui/styles';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

const BIRDS = [
  { y: 70, size: 1, wait: -6, every: 18 },
  { y: 92, size: 0.75, wait: -14, every: 22 },
  { y: 58, size: 0.6, wait: -3, every: 26 },
];

/** Birds crossing their parent SVG from left to right, flapping as they go. */
function Birds() {
  return (
    <>
      {BIRDS.map(({ y, size, wait, every }) => (
        <g key={y} className="ata-fly" style={vars({ wait, every })}>
          <g transform={`translate(0 ${y}) scale(${size})`}>
            <path className="ata-flap" style={vars({ wait: wait / 7 })} d="M-10 0 Q -5 -7 0 0 Q 5 -7 10 0" fill="none" stroke="var(--bird)" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </>
  );
}

/**
 * The sunset: a glowing sun that slowly sinks (or, with `photoUrl`, the couple's photo as the sun), birds flying
 * across and three ranges of hills, 800 × 300 so it spans wide screens. It has no sky of its own: it sits on the
 * sky gradient of its parent (.ata-sky), anchored to the bottom.
 */
export function SunsetScene({ className, photoUrl }: { className?: string; photoUrl?: string | null }) {
  const glowId = useId();
  const clipId = useId();

  return (
    <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0.45" stopColor="var(--sun-glow)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--sun-glow)" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipId}>
          <circle cx="400" cy="172" r="62" />
        </clipPath>
      </defs>
      <g className="ata-sink">
        <circle className="ata-glow" cx="400" cy="172" r="120" fill={`url(#${glowId})`} />
        {photoUrl ? (
          <>
            <image href={photoUrl} x="338" y="110" width="124" height="124" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
            <circle cx="400" cy="172" r="62" fill="none" stroke="var(--sun)" strokeWidth="5" />
          </>
        ) : (
          <circle cx="400" cy="172" r="62" fill="var(--sun)" />
        )}
      </g>
      <Birds />
      <path d="M0 200 C 60 186, 120 196, 180 204 S 290 190, 330 206 S 450 182, 500 196 S 620 184, 680 198 S 770 188, 800 196 V 300 H 0 Z" fill="var(--hill-far)" />
      <path d="M0 232 C 70 220, 140 226, 210 236 S 330 214, 400 228 S 520 222, 580 232 S 720 216, 800 228 V 300 H 0 Z" fill="var(--hill-mid)" />
      <path d="M0 262 C 90 250, 180 256, 270 262 S 430 248, 520 258 S 700 250, 800 256 V 300 H 0 Z" fill="var(--hill-near)" />
    </svg>
  );
}

const PLUMES = [
  { x: 30, top: 40, lean: -10, wait: 0 },
  { x: 52, top: 18, lean: 4, wait: -1.2 },
  { x: 74, top: 34, lean: 14, wait: -2.1 },
  { x: 92, top: 56, lean: 22, wait: -0.6 },
];

/** A tuft of pampas grass, about 120 × 200, its plumes swaying each at its own pace. */
export function Pampas({ className, wait = 0 }: { className?: string; wait?: number }) {
  return (
    <svg viewBox="0 0 120 200" className={className} aria-hidden="true">
      {PLUMES.map(({ x, top, lean, wait: delay }) => (
        <g key={x} className="ata-sway" style={vars({ wait: delay + wait, origin: `60px 200px` })}>
          <path d={`M60 200 Q ${(60 + x) / 2} ${(200 + top) / 2 + 20} ${x} ${top + 40}`} fill="none" stroke="var(--pampas-stem)" strokeWidth="1.8" />
          <g transform={`translate(${x} ${top + 40}) rotate(${lean})`}>
            <path d="M0 0 C -12 -14, -10 -40, 0 -58 C 10 -40, 12 -14, 0 0 Z" fill="var(--pampas)" />
            {[-10, -22, -34, -46].map((y) => (
              <path key={y} d={`M0 ${y} l -9 -8 M0 ${y} l 9 -8`} stroke="var(--pampas-stem)" strokeOpacity="0.35" strokeWidth="1" />
            ))}
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Half a sun on the horizon whose long and short rays turn slowly behind it. */
export function HorizonSun({ className }: { className?: string }) {
  const clipId = useId();

  return (
    <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
      <clipPath id={clipId}>
        <rect width="240" height="116" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <g className="ata-spin" style={{ transformOrigin: '120px 116px' }}>
          {Array.from({ length: 24 }, (_, index) => (
            <path
              key={index}
              d={index % 2 ? 'M120 30 L 123 6 L 117 6 Z' : 'M120 22 L 124 -14 L 116 -14 Z'}
              fill="currentColor"
              opacity={index % 2 ? 0.45 : 0.7}
              transform={`rotate(${index * 15} 120 116)`}
            />
          ))}
        </g>
        <circle cx="120" cy="116" r="58" fill="currentColor" />
      </g>
      <path d="M0 116 H 240" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const STARS = [
  { x: 6, y: 18, s: 1, wait: 0 },
  { x: 18, y: 52, s: 0.6, wait: -1.1 },
  { x: 30, y: 12, s: 0.8, wait: -2.3 },
  { x: 44, y: 40, s: 0.5, wait: -0.7 },
  { x: 58, y: 16, s: 0.9, wait: -1.8 },
  { x: 70, y: 46, s: 0.6, wait: -2.9 },
  { x: 82, y: 22, s: 1, wait: -0.4 },
  { x: 94, y: 58, s: 0.7, wait: -1.5 },
];

/** Stars twinkling over their (relative) parent, with a crescent moon. */
export function NightSky() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {STARS.map(({ x, y, s, wait }) => (
        <svg key={`${x}-${y}`} viewBox="-10 -10 20 20" className="ata-twinkle absolute" style={{ left: `${x}%`, top: `${y}%`, width: 18 * s, height: 18 * s, ...vars({ wait }) }}>
          <path d="M0 -9 L 2 -2 L 9 0 L 2 2 L 0 9 L -2 2 L -9 0 L -2 -2 Z" fill="var(--star)" />
        </svg>
      ))}
      <svg viewBox="0 0 60 60" className="absolute top-10 right-[12%] w-14">
        <path d="M34 6 A 24 24 0 1 0 54 40 A 19 19 0 1 1 34 6 Z" fill="var(--star)" />
      </svg>
    </div>
  );
}

/** A small sun with short rays, e.g. for the section titles. */
export function SunMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" className={cn('text-(--sun)', className)} aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <path key={index} d="M0 -18 V -12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${index * 45})`} />
      ))}
      <circle r="8" fill="currentColor" />
    </svg>
  );
}
