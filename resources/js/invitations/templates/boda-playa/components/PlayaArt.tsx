/*
 * Animated illustrations of the boda-playa template, drawn in its tokens (--sky-top, --sky-low, --sun, --sun-glow,
 * --sea-deep, --sea, --sea-light, --foam, --sand, --sand-deep, --palm, --palm-dark, --trunk, --coral, --shell, --gull,
 * --star): waves that roll on and bob, a shore whose foam laps the sand while two trails of footprints walk toward each
 * other, palms whose fronds sway, gulls gliding across, a glowing sun, scallop shells and starfish that rock, bubbles
 * rising under the sea, a message in a bottle and a moonlit night whose reflection shimmers on the water. The motion
 * lives in this template's theme.css.
 */
import { useId, type CSSProperties } from 'react';
import { cn } from '../../../components/ui/styles';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

/**
 * A strip of waves 1600 wide whose crests repeat every `length` (a divisor of 800), filled down to `height`: rolled
 * by half its width, it loops without a seam.
 */
function wavePath(amplitude: number, length: number, height: number, base = amplitude + 2): string {
  let path = `M0 ${base} Q ${length / 4} ${base - amplitude} ${length / 2} ${base}`;
  for (let x = length; x <= 1600; x += length / 2) {
    path += ` T ${x} ${base}`;
  }
  return `${path} V ${height} H 0 Z`;
}

interface WaveLayer {
  fill: string;
  /** Distance from the top of the sea, in percent. */
  top: number;
  amplitude: number;
  length: number;
  /** Seconds to roll one period (negative rolls the other way). */
  every: number;
  wait: number;
}

const SEA_LAYERS: WaveLayer[] = [
  { fill: 'var(--sea-deep)', top: 0, amplitude: 4, length: 100, every: 30, wait: 0 },
  { fill: 'var(--sea)', top: 22, amplitude: 7, length: 160, every: -22, wait: -1.5 },
  { fill: 'var(--sea-light)', top: 50, amplitude: 9, length: 200, every: 16, wait: -3 },
];

/** Layers of waves, each rolling at its own pace and bobbing, that fill their (relative) parent. */
export function Sea({ className, layers = SEA_LAYERS }: { className?: string; layers?: WaveLayer[] }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden="true">
      {layers.map(({ fill, top, amplitude, length, every, wait }) => (
        <div key={top} className="pla-bob absolute inset-x-0 bottom-0" style={{ top: `${top}%`, ...vars({ wait, every: 4 + top / 20 }) }}>
          <svg
            viewBox={`0 0 1600 100`}
            preserveAspectRatio="none"
            className="pla-roll h-full w-[200%] max-w-none"
            style={{ ...vars({ every: Math.abs(every) }), animationDirection: every < 0 ? 'reverse' : 'normal' }}
          >
            <path d={wavePath(amplitude, length, 100)} fill={fill} />
          </svg>
        </div>
      ))}
    </div>
  );
}

/** One bare footprint pointing up, about 8 × 17. */
function Footprint() {
  return (
    <>
      <ellipse cx="0" cy="2" rx="3.4" ry="6.4" />
      <circle cx="-2.9" cy="-6.6" r="1.25" />
      <circle cx="-0.9" cy="-7.9" r="1.15" />
      <circle cx="1.1" cy="-7.8" r="1.05" />
      <circle cx="2.8" cy="-6.8" r="0.95" />
    </>
  );
}

/** The steps of a walk from `from` to `to`, left and right feet alternating on either side of the line. */
function steps(from: [number, number], to: [number, number], count: number) {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const side: [number, number] = [-Math.sin(angle) * 5, Math.cos(angle) * 5];
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    const offset = index % 2 ? 1 : -1;
    return {
      x: x0 + (x1 - x0) * t + side[0] * offset,
      y: y0 + (y1 - y0) * t + side[1] * offset,
      rotate: (angle * 180) / Math.PI + 90,
    };
  });
}

const TRAILS = [steps([236, 132], [384, 66], 8), steps([564, 132], [416, 66], 8)];

/**
 * The shore, 800 × 170: the sand under a line of foam that laps up and down, scattered shells and a starfish, and two
 * trails of footprints that walk toward each other until a heart is drawn where they meet; then the sea erases them
 * and they start over. Anchored to the top of its box, so the foam meets the sea above it.
 */
export function Shore({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 170" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden="true">
      <path d="M0 18 C 120 6, 220 24, 340 14 S 560 4, 660 16 S 760 22, 800 12 V 170 H 0 Z" fill="var(--sand)" />
      <path d="M0 120 C 160 104, 320 128, 480 112 S 720 118, 800 108 V 170 H 0 Z" fill="var(--sand-deep)" opacity="0.5" />
      <g className="pla-lap" style={vars({ wait: 0 })}>
        <path d="M0 0 H 800 V 16 C 740 26, 690 12, 640 20 S 540 30, 470 18 S 360 10, 300 22 S 180 30, 120 18 S 40 12, 0 22 Z" fill="var(--foam)" opacity="0.9" />
      </g>
      <g className="pla-lap" style={vars({ wait: -3 })}>
        <path d="M0 0 H 800 V 8 C 700 16, 620 6, 540 12 S 400 18, 320 10 S 160 6, 80 14 S 20 10, 0 12 Z" fill="var(--sea-light)" />
      </g>

      <g fill="var(--sand-deep)">
        {TRAILS.flat().map(({ x, y, rotate }, index) => (
          <g key={`${x}-${y}`} className="pla-step" style={vars({ wait: (index % 8) * 0.45 })} transform={`translate(${x} ${y}) rotate(${rotate}) scale(1.15)`}>
            <Footprint />
          </g>
        ))}
        <path
          className="pla-step"
          style={vars({ wait: 8 * 0.45 })}
          d="M400 54 C 392 46, 380 50, 384 40 C 386 34, 394 34, 400 40 C 406 34, 414 34, 416 40 C 420 50, 408 46, 400 54 Z"
          fill="none"
          stroke="var(--sand-deep)"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </g>

      <g transform="translate(130 80) scale(0.8)">
        <Scallop />
      </g>
      <g transform="translate(672 92) rotate(18) scale(0.9)">
        <StarfishArt />
      </g>
      <g transform="translate(586 58) rotate(-20) scale(0.5)">
        <Scallop />
      </g>
      <circle cx="300" cy="112" r="3" fill="var(--shell)" />
      <circle cx="312" cy="118" r="2" fill="var(--shell)" />
      <circle cx="510" cy="114" r="2.5" fill="var(--shell)" />
    </svg>
  );
}

/** A scallop shell centered on 0 0, about 40 × 36. */
function Scallop() {
  return (
    <g>
      <path d="M0 16 L -20 -4 C -18 -18, -8 -22, 0 -22 C 8 -22, 18 -18, 20 -4 Z" fill="var(--shell)" stroke="var(--coral)" strokeOpacity="0.5" strokeWidth="1.4" strokeLinejoin="round" />
      {[-14, -7, 0, 7, 14].map((x) => (
        <path key={x} d={`M0 14 L ${x} -20`} stroke="var(--coral)" strokeOpacity="0.45" strokeWidth="1.2" />
      ))}
      <path d="M-6 14 h12 l -2 6 h-8 Z" fill="var(--shell)" stroke="var(--coral)" strokeOpacity="0.5" strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  );
}

/** A five-armed starfish with dots, centered on 0 0, about 40 across. */
function StarfishArt() {
  const points = Array.from({ length: 10 }, (_, index) => {
    const radius = index % 2 ? 7.5 : 19;
    const angle = (index * Math.PI) / 5 - Math.PI / 2;
    return `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
  });

  return (
    <g>
      <path d={`M${points.join(' L ')} Z`} fill="var(--coral)" stroke="var(--coral)" strokeWidth="5" strokeLinejoin="round" />
      {Array.from({ length: 5 }, (_, index) => {
        const angle = (index * 2 * Math.PI) / 5 - Math.PI / 2;
        return [6, 11].map((radius) => (
          <circle key={`${index}-${radius}`} cx={Math.cos(angle) * radius} cy={Math.sin(angle) * radius} r="1.2" fill="var(--shell)" opacity="0.8" />
        ));
      })}
      <circle r="2" fill="var(--shell)" opacity="0.8" />
    </g>
  );
}

/** A scallop shell that rocks gently, e.g. over a card. */
export function Shell({ className, wait = 0 }: { className?: string; wait?: number }) {
  return (
    <svg viewBox="-24 -26 48 50" className={className} aria-hidden="true">
      <g className="pla-rock" style={vars({ wait })}>
        <Scallop />
      </g>
    </svg>
  );
}

/** A small starfish, e.g. for the section titles; it rocks when `animated`. */
export function Starfish({ className, animated = false, wait = 0 }: { className?: string; animated?: boolean; wait?: number }) {
  return (
    <svg viewBox="-24 -24 48 48" className={className} aria-hidden="true">
      <g className={cn(animated && 'pla-rock')} style={vars({ wait })}>
        <StarfishArt />
      </g>
    </svg>
  );
}

const FRONDS = [
  { angle: -168, length: 1, wait: 0 },
  { angle: -140, length: 0.95, wait: -0.8 },
  { angle: -100, length: 0.8, wait: -1.6 },
  { angle: -62, length: 0.9, wait: -2.4 },
  { angle: -28, length: 1, wait: -1.2 },
  { angle: 8, length: 0.95, wait: -2 },
  { angle: 150, length: 0.85, wait: -0.4 },
];

/** A frond pointing right from 0 0: a smooth top edge and a scalloped one beneath, like its leaflets. */
const FROND =
  'M0 0 C 34 -34, 84 -30, 118 8 C 106 0, 98 -2, 92 8 C 84 -6, 74 -8, 66 4 C 58 -8, 48 -10, 40 0 C 32 -10, 22 -8, 16 -2 C 10 -6, 4 -4, 0 0 Z';

/**
 * A palm tree, 220 × 340, leaning right from the bottom left corner: a ringed trunk, coconuts and fronds that sway
 * each at its own pace while the whole crown rocks in the breeze.
 */
export function Palm({ className, wait = 0 }: { className?: string; wait?: number }) {
  const crown = { x: 140, y: 78 };

  return (
    <svg viewBox="0 0 220 340" className={cn('overflow-visible', className)} aria-hidden="true">
      <g className="pla-sway" style={vars({ wait, every: 7, origin: '40px 340px' })}>
        <path d="M30 340 C 36 260, 70 170, 136 82 L 148 88 C 88 176, 58 262, 54 340 Z" fill="var(--trunk)" />
        {Array.from({ length: 11 }, (_, index) => {
          const t = index / 11;
          const y = 330 - t * 240;
          const x = 42 + t * t * 70 + t * 30;
          return <path key={index} d={`M${x - 11} ${y} q 12 -6 24 0`} fill="none" stroke="var(--palm-dark)" strokeOpacity="0.35" strokeWidth="2.2" strokeLinecap="round" />;
        })}
        {FRONDS.map(({ angle, length, wait: delay }) => (
          <g key={angle} className="pla-sway" style={vars({ wait: delay + wait, every: 4.5, origin: `${crown.x}px ${crown.y}px` })}>
            <g transform={`translate(${crown.x} ${crown.y}) rotate(${angle}) scale(${length})`}>
              <path d={FROND} fill={angle > -100 && angle < 0 ? 'var(--palm)' : 'var(--palm-dark)'} transform={Math.abs(angle) > 90 ? 'scale(1 -1)' : undefined} />
            </g>
          </g>
        ))}
        <circle cx={crown.x - 6} cy={crown.y + 8} r="7" fill="var(--trunk)" />
        <circle cx={crown.x + 5} cy={crown.y + 10} r="6.5" fill="var(--trunk)" opacity="0.85" />
      </g>
    </svg>
  );
}

const GULLS = [
  { y: 46, size: 1, wait: -4, every: 24 },
  { y: 78, size: 0.7, wait: -15, every: 30 },
  { y: 30, size: 0.55, wait: -9, every: 34 },
];

/** Gulls gliding across their 800 × 140 box, flapping lazily. */
export function Gulls({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 140" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      {GULLS.map(({ y, size, wait, every }) => (
        <g key={y} className="pla-glide" style={vars({ wait, every })}>
          <g transform={`translate(0 ${y}) scale(${size})`}>
            <path
              className="pla-flap"
              style={vars({ wait: wait / 5 })}
              d="M-16 -2 Q -8 -10 0 0 Q 8 -10 16 -2"
              fill="none"
              stroke="var(--gull)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** A sun in a soft, pulsing glow. */
export function Sun({ className }: { className?: string }) {
  const glowId = useId();

  return (
    <svg viewBox="-60 -60 120 120" className={className} aria-hidden="true">
      <radialGradient id={glowId}>
        <stop offset="0.4" stopColor="var(--sun-glow)" stopOpacity="0.95" />
        <stop offset="1" stopColor="var(--sun-glow)" stopOpacity="0" />
      </radialGradient>
      <circle className="pla-glow" r="58" fill={`url(#${glowId})`} />
      <circle r="26" fill="var(--sun)" />
    </svg>
  );
}

const BUBBLES = [
  { left: 8, size: 10, wait: 0, every: 7 },
  { left: 18, size: 6, wait: -3, every: 6 },
  { left: 31, size: 14, wait: -5, every: 9 },
  { left: 47, size: 7, wait: -1.5, every: 6.5 },
  { left: 62, size: 11, wait: -4, every: 8 },
  { left: 74, size: 6, wait: -6, every: 7 },
  { left: 86, size: 12, wait: -2, every: 8.5 },
  { left: 94, size: 7, wait: -0.5, every: 6 },
];

/** Bubbles rising from the bottom of their (relative) parent. */
export function Bubbles() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {BUBBLES.map(({ left, size, wait, every }) => (
        <span
          key={left}
          className="pla-rise absolute -bottom-4 rounded-full border border-white/60 bg-white/15"
          style={{ left: `${left}%`, width: size, height: size, ...vars({ wait, every }) }}
        />
      ))}
    </div>
  );
}

/** A bottle lying on the sand with a rolled letter inside, tied with a coral ribbon; it rocks as if the sea left it. */
export function MessageBottle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 110" className={className} aria-hidden="true">
      <ellipse cx="100" cy="98" rx="74" ry="7" fill="var(--sand-deep)" opacity="0.6" />
      <g className="pla-bottle">
        <g transform="rotate(-14 100 60)">
          <path
            d="M30 44 C 30 34, 38 30, 48 30 H 118 C 132 30, 138 40, 150 44 H 162 V 76 H 150 C 138 80, 132 90, 118 90 H 48 C 38 90, 30 86, 30 76 Z"
            fill="var(--sea-light)"
            fillOpacity="0.55"
            stroke="var(--sea)"
            strokeWidth="2.5"
          />
          <rect x="160" y="47" width="16" height="26" rx="3" fill="var(--trunk)" />
          <rect x="52" y="44" width="70" height="32" rx="4" fill="var(--shell)" />
          <path d="M52 52 H 122 M52 60 H 122 M52 68 H 122" stroke="var(--sand-deep)" strokeWidth="1.2" />
          <path d="M86 42 V 78" stroke="var(--coral)" strokeWidth="4" />
          <path d="M86 60 l -8 -8 m 8 8 l 8 -8" stroke="var(--coral)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M40 40 C 46 36, 60 36, 72 37" fill="none" stroke="white" strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

const STARS = [
  { x: 6, y: 14, s: 1, wait: 0 },
  { x: 16, y: 40, s: 0.6, wait: -1.1 },
  { x: 27, y: 10, s: 0.8, wait: -2.3 },
  { x: 40, y: 30, s: 0.5, wait: -0.7 },
  { x: 55, y: 12, s: 0.9, wait: -1.8 },
  { x: 66, y: 36, s: 0.6, wait: -2.9 },
  { x: 90, y: 22, s: 1, wait: -0.4 },
  { x: 96, y: 44, s: 0.7, wait: -1.5 },
];

const GLINTS = [
  { width: 70, top: 10, wait: 0 },
  { width: 110, top: 26, wait: -0.8 },
  { width: 60, top: 42, wait: -1.6 },
  { width: 130, top: 58, wait: -2.4 },
  { width: 80, top: 74, wait: -1.2 },
];

/**
 * The beach at night over its (relative) parent: twinkling stars, a full moon and, on the sea along the bottom, the
 * moon's reflection shimmering in strokes of light.
 */
export function NightBeach() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {STARS.map(({ x, y, s, wait }) => (
        <svg key={`${x}-${y}`} viewBox="-10 -10 20 20" className="pla-twinkle absolute" style={{ left: `${x}%`, top: `${y}%`, width: 16 * s, height: 16 * s, ...vars({ wait }) }}>
          <path d="M0 -9 L 2 -2 L 9 0 L 2 2 L 0 9 L -2 2 L -9 0 L -2 -2 Z" fill="var(--star)" />
        </svg>
      ))}
      <div className="absolute top-10 right-[14%] size-16 rounded-full bg-(--star) shadow-[0_0_60px_18px_oklch(0.96_0.04_95/0.25)]" />
      <div className="absolute inset-x-0 bottom-0 h-44">
        <Sea
          layers={[
            { fill: 'var(--sea)', top: 0, amplitude: 4, length: 100, every: 34, wait: 0 },
            { fill: 'var(--sea-deep)', top: 40, amplitude: 6, length: 160, every: -26, wait: -2 },
          ]}
        />
        {GLINTS.map(({ width, top, wait }) => (
          <span
            key={top}
            className="pla-shimmer absolute right-[14%] h-[3px] translate-x-[calc(50%-32px)] rounded-full bg-(--star)"
            style={{ top: `${top}%`, width, ...vars({ wait }) }}
          />
        ))}
      </div>
    </div>
  );
}

/** A wavy edge to lay at the bottom of a section, filled with the color (`text-*`) of the section that follows. */
export function WaveEdge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className={cn('block h-8 w-full sm:h-12', className)} aria-hidden="true">
      <path d="M0 30 C 160 6, 320 6, 480 28 S 800 54, 960 30 S 1280 4, 1440 26 V 60 H 0 Z" fill="currentColor" />
    </svg>
  );
}
