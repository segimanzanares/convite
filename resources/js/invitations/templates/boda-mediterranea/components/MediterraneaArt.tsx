/*
 * Animated illustrations of the boda-mediterranea template, drawn in its tokens (--tile, --tile-light, --tile-ground,
 * --sea, --sea-light, --foam, --lemon, --lemon-light, --lemon-leaf, --sun, --sail, --hull): azulejo tiles (as a
 * pattern and as single tiles that flip in), a lemon branch that sways with its lemons bobbing, waves that roll on,
 * a sailboat that rocks on them, a sun whose rays turn and a crescent moon. The motion lives in this template's
 * theme.css.
 */
import { useId, type CSSProperties } from 'react';
import { cn } from '../../../components/ui/styles';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

/** One azulejo, 100 × 100: corner quarter-circles, a four-petal flower with a lemon heart and diamonds on its edges. */
function TileArt() {
  return (
    <>
      <rect width="100" height="100" fill="var(--tile-ground)" />
      <g fill="var(--tile)">
        <circle cx="0" cy="0" r="22" />
        <circle cx="100" cy="0" r="22" />
        <circle cx="0" cy="100" r="22" />
        <circle cx="100" cy="100" r="22" />
        <ellipse cx="50" cy="50" rx="9" ry="27" />
        <ellipse cx="50" cy="50" rx="27" ry="9" />
        <ellipse cx="50" cy="50" rx="7" ry="22" transform="rotate(45 50 50)" opacity="0.55" />
        <ellipse cx="50" cy="50" rx="7" ry="22" transform="rotate(-45 50 50)" opacity="0.55" />
      </g>
      <g fill="var(--tile-ground)">
        <circle cx="0" cy="0" r="12" />
        <circle cx="100" cy="0" r="12" />
        <circle cx="0" cy="100" r="12" />
        <circle cx="100" cy="100" r="12" />
        <circle cx="50" cy="50" r="9" />
      </g>
      <circle cx="50" cy="50" r="4.5" fill="var(--lemon)" />
      <g fill="var(--tile-light)">
        <path d="M50 0 l6 7 l-6 7 l-6 -7 Z" />
        <path d="M50 100 l6 -7 l-6 -7 l-6 7 Z" />
        <path d="M0 50 l7 -6 l7 6 l-7 6 Z" />
        <path d="M100 50 l-7 -6 l-7 6 l7 6 Z" />
      </g>
    </>
  );
}

/** A surface tiled with azulejos, filling its (relative) parent; `size` is the side of one tile in pixels. */
export function TilePattern({ className, size = 56 }: { className?: string; size?: number }) {
  const id = useId();

  return (
    <svg className={cn('absolute inset-0 size-full', className)} aria-hidden="true">
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <svg viewBox="0 0 100 100" width={size} height={size}>
            <TileArt />
          </svg>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** A single azulejo; `flip` makes it turn in (with `wait` of delay) once an ancestor gets .is-visible. */
export function Tile({ className, flip = false, wait = 0 }: { className?: string; flip?: boolean; wait?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={cn(flip && 'med-flip', className)} style={vars({ wait })} aria-hidden="true">
      <TileArt />
    </svg>
  );
}

/** A lemon around (0, 0), about 40 × 26, pointing right. */
function Lemon() {
  return (
    <>
      <path d="M-20 0 Q -19 -13 0 -13 Q 19 -13 21 0 Q 19 13 0 13 Q -19 13 -20 0 Z" fill="var(--lemon)" />
      <path d="M21 0 l4 -1.5 l0 3 Z M-20 0 l-3 -1.4 l0 2.8 Z" fill="var(--lemon)" />
      <ellipse cx="-5" cy="-5" rx="8" ry="3.5" fill="var(--lemon-light)" />
    </>
  );
}

/** A pointed leaf whose stalk is at (0, 0). */
function LemonLeaf() {
  return (
    <>
      <path d="M0 0 Q 10 -16 0 -34 Q -10 -16 0 0 Z" fill="var(--lemon-leaf)" />
      <path d="M0 -2 V -30" stroke="var(--lemon-light)" strokeOpacity="0.5" strokeWidth="1" />
    </>
  );
}

const BRANCH_LEAVES = [
  { x: 176, y: 22, rot: -70 },
  { x: 160, y: 38, rot: 40 },
  { x: 140, y: 50, rot: -100 },
  { x: 118, y: 66, rot: 25 },
  { x: 96, y: 84, rot: -120 },
  { x: 74, y: 104, rot: 10 },
  { x: 54, y: 126, rot: -140 },
  { x: 40, y: 150, rot: 200 },
];

const LEMONS = [
  { x: 150, y: 78, rot: 80, wait: 0 },
  { x: 104, y: 118, rot: 100, wait: -1.4 },
  { x: 58, y: 170, rot: 76, wait: -2.6 },
];

/** A lemon branch hanging from the top-right corner, about 200 × 220, that sways while its lemons bob. */
export function LemonBranch({ className, wait = 0 }: { className?: string; wait?: number }) {
  return (
    <svg viewBox="0 0 200 220" className={className} aria-hidden="true">
      <g className="med-sway" style={vars({ origin: '200px 0px', every: 6, wait })}>
        <path d="M204 0 C 170 30, 120 50, 90 90 S 46 150, 40 176" fill="none" stroke="var(--lemon-leaf)" strokeWidth="3.4" strokeLinecap="round" />
        {LEMONS.map(({ x, y, rot, wait: delay }) => (
          <g key={x} transform={`translate(${x} ${y - 24})`}>
            <g className="med-bob" style={vars({ wait: delay + wait })}>
              <path d="M0 0 V 10" stroke="var(--lemon-leaf)" strokeWidth="2" />
              <g transform={`translate(0 28) rotate(${rot})`}>
                <Lemon />
              </g>
            </g>
          </g>
        ))}
        {BRANCH_LEAVES.map(({ x, y, rot }) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <LemonLeaf />
          </g>
        ))}
      </g>
    </svg>
  );
}

const WAVE_PERIOD = 300;
const WAVE_PATH = (() => {
  let path = 'M0 30';
  for (let x = 0; x < 1200; x += WAVE_PERIOD) {
    path += ` Q ${x + WAVE_PERIOD / 4} 8 ${x + WAVE_PERIOD / 2} 30 Q ${x + (WAVE_PERIOD * 3) / 4} 52 ${x + WAVE_PERIOD} 30`;
  }
  return `${path} L 1200 80 L 0 80 Z`;
})();

const WAVE_LAYERS = [
  { fill: 'var(--sea-light)', every: 16, offset: 0, height: 'h-14' },
  { fill: 'var(--sea)', every: 11, offset: -4, height: 'h-12' },
  { fill: 'var(--foam)', every: 22, offset: -9, height: 'h-8' },
];

/** Three layers of waves rolling on at their own pace, along the bottom of their (relative) parent. */
export function Waves({ className, layers = WAVE_LAYERS }: { className?: string; layers?: typeof WAVE_LAYERS }) {
  return (
    <div className={cn('pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden', className)} aria-hidden="true">
      {layers.map(({ fill, every, offset, height }, index) => (
        <svg
          key={fill}
          viewBox="0 0 1200 80"
          preserveAspectRatio="none"
          className={cn('med-wave absolute bottom-0 left-0 w-[200%]', height)}
          style={{ ...vars({ every, wait: offset }), animationDirection: index % 2 ? 'reverse' : 'normal' }}
        >
          <path d={WAVE_PATH} fill={fill} />
        </svg>
      ))}
    </div>
  );
}

/** A sailboat with a terracotta hull and a striped sail, rocking on the waves. */
export function Sailboat({ className, wait = 0 }: { className?: string; wait?: number }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <g className="med-rock" style={vars({ wait })}>
        <path d="M60 10 V 92" stroke="var(--hull)" strokeWidth="3" strokeLinecap="round" />
        <path d="M63 14 L 104 84 H 63 Z" fill="var(--sail)" />
        <path d="M63 50 L 84 50 L 92 64 L 63 64 Z" fill="var(--tile)" />
        <path d="M57 26 L 22 84 H 57 Z" fill="var(--sail)" opacity="0.9" />
        <path d="M60 10 l 16 5 l -16 5 Z" fill="var(--lemon)" />
        <path d="M14 90 H 106 L 92 108 H 28 Z" fill="var(--hull)" />
        <path d="M18 94 H 102" stroke="var(--sail)" strokeWidth="2.4" />
      </g>
    </svg>
  );
}

/** A sun whose rays turn slowly. */
export function Sun({ className }: { className?: string }) {
  return (
    <svg viewBox="-60 -60 120 120" className={className} aria-hidden="true">
      <g className="med-spin">
        {Array.from({ length: 12 }, (_, index) => (
          <path key={index} d="M0 -56 L 5 -40 L -5 -40 Z" fill="var(--sun)" transform={`rotate(${index * 30})`} />
        ))}
      </g>
      <circle r="32" fill="var(--sun)" />
      <circle r="24" fill="var(--lemon-light)" opacity="0.6" />
    </svg>
  );
}

/** A crescent moon with two twinkling stars, for the night footer. */
export function Moon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
      <path d="M62 8 A 30 30 0 1 0 90 52 A 24 24 0 1 1 62 8 Z" fill="var(--lemon-light)" />
      <path className="med-twinkle" style={vars({ wait: 0 })} d="M22 20 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 Z" fill="var(--foam)" />
      <path className="med-twinkle" style={vars({ wait: -1.2 })} d="M104 14 l1.5 4.5 l4.5 1.5 l-4.5 1.5 l-1.5 4.5 l-1.5 -4.5 l-4.5 -1.5 l4.5 -1.5 Z" fill="var(--foam)" />
    </svg>
  );
}
