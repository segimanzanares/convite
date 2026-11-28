/*
 * Animated illustrations of the xv-paris template, drawn in its tokens (--ink, --stripe, --balloon-a, --balloon-b,
 * --balloon-c, --cream, --gold): an Eiffel Tower whose lattice draws itself once it scrolls into view and then
 * sparkles, hot-air balloons that float, a striped scalloped awning and macarons that bounce in. The motion lives in
 * this template's theme.css.
 */
import { useId, type CSSProperties } from 'react';
import { cn } from '../../../components/ui/styles';
import { useScrollReveal } from '../../../hooks/useScrollReveal';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

const TOWER_LINES = [
  // Legs and arch
  'M14 258 C 34 210, 44 170, 50 120 M106 258 C 86 210, 76 170, 70 120',
  'M34 258 C 40 236, 52 222, 60 220 C 68 222, 80 236, 86 258',
  // First and second platforms
  'M26 196 H 94 M30 190 H 90 M44 128 H 76 M46 122 H 74',
  // Lattice
  'M30 190 L 52 128 M90 190 L 68 128 M30 196 L 60 220 L 90 196 M46 122 L 56 66 M74 122 L 64 66 M48 110 L 72 92 M72 110 L 48 92',
  // Top and spire
  'M54 66 H 66 M56 66 L 59 30 M64 66 L 61 30 M57 30 H 63 M60 30 V 4',
];

const LIGHTS = [
  { x: 40, y: 182, wait: 0 },
  { x: 80, y: 176, wait: -0.7 },
  { x: 58, y: 150, wait: -1.4 },
  { x: 52, y: 104, wait: -0.3 },
  { x: 68, y: 96, wait: -1.1 },
  { x: 60, y: 48, wait: -1.8 },
  { x: 60, y: 10, wait: -0.9 },
  { x: 28, y: 230, wait: -2.2 },
  { x: 92, y: 232, wait: -1.6 },
];

/** The Eiffel Tower, 120 × 260: its lattice draws itself from the ground up once it scrolls into view, then sparkles. */
export function EiffelTower({ className }: { className?: string }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.15);

  return (
    <svg ref={ref} viewBox="0 0 120 262" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      {TOWER_LINES.map((d, index) => (
        <path
          key={d}
          className="par-draw"
          style={vars({ wait: index * 0.35 })}
          d={d}
          pathLength={1}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={index === 0 ? 2.6 : 1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {LIGHTS.map(({ x, y, wait }) => (
        <circle key={`${x}-${y}`} className="par-sparkle" style={vars({ wait })} cx={x} cy={y} r="2.4" fill="var(--gold)" />
      ))}
    </svg>
  );
}

const BALLOON_COLORS = ['var(--balloon-a)', 'var(--balloon-b)', 'var(--balloon-c)'];

/** A striped hot-air balloon with its basket, 80 × 120, bobbing in the air. */
export function Balloon({ className, color = 0, wait = 0 }: { className?: string; color?: number; wait?: number }) {
  const clipId = useId();
  const envelope = 'M40 4 C 14 4, 4 26, 4 44 C 4 64, 26 78, 32 88 H 48 C 54 78, 76 64, 76 44 C 76 26, 66 4, 40 4 Z';
  const main = BALLOON_COLORS[color % 3];
  const other = BALLOON_COLORS[(color + 1) % 3];

  return (
    <svg viewBox="0 0 80 122" className={cn('par-float', className)} style={vars({ wait })} aria-hidden="true">
      <clipPath id={clipId}>
        <path d={envelope} />
      </clipPath>
      <path d={envelope} fill={main} />
      <g clipPath={`url(#${clipId})`} fill={other}>
        <path d="M30 0 C 22 30, 22 60, 34 92 H 40 V 0 Z" />
        <path d="M62 0 C 66 30, 62 60, 50 92 H 56 C 70 60, 74 30, 70 0 Z" opacity="0.8" />
        <rect y="40" width="80" height="6" fill="var(--cream)" opacity="0.7" />
      </g>
      <path d="M33 90 L 30 104 M47 90 L 50 104" stroke="var(--ink)" strokeWidth="1.2" />
      <rect x="28" y="104" width="24" height="14" rx="3" fill="var(--ink)" />
      <path d="M30 109 H 50" stroke="var(--cream)" strokeOpacity="0.4" />
    </svg>
  );
}

/** A striped awning with a scalloped edge across the top of its parent, like a Parisian café's. */
export function Awning({ className }: { className?: string }) {
  const id = useId();

  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" className={cn('block h-10 w-full', className)} aria-hidden="true">
      <defs>
        <pattern id={id} width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="20" height="40" fill="var(--stripe)" />
          <rect x="20" width="20" height="40" fill="var(--cream)" />
        </pattern>
      </defs>
      <path
        d={`M0 0 H 400 V 26 ${Array.from({ length: 20 }, (_, index) => `A 10 10 0 0 1 ${400 - (index + 1) * 20} 26`).join(' ')} Z`}
        fill={`url(#${id})`}
      />
    </svg>
  );
}

const MACARON_COLORS = ['var(--balloon-a)', 'var(--balloon-b)', 'var(--balloon-c)', 'var(--gold)'];

/** A macaron seen from the side, in the pastel of its `index`; it bounces in once an ancestor gets .is-visible. */
export function Macaron({ index = 0, className }: { index?: number; className?: string }) {
  const color = MACARON_COLORS[index % MACARON_COLORS.length];

  return (
    <div className={cn('par-bounce relative aspect-[1.25] w-full', className)} style={vars({ wait: index * 0.15 })}>
      <svg viewBox="0 0 100 80" className="absolute inset-0 size-full" aria-hidden="true">
        <path d="M6 34 C 6 8, 94 8, 94 34 C 94 38, 6 38, 6 34 Z" fill={color} />
        <path d="M8 34 Q 12 30, 16 34 Q 20 30, 24 34 Q 28 30, 32 34 Q 36 30, 40 34 Q 44 30, 48 34 Q 52 30, 56 34 Q 60 30, 64 34 Q 68 30, 72 34 Q 76 30, 80 34 Q 84 30, 88 34 Q 92 30, 94 34" fill="none" stroke={color} strokeWidth="3" filter="brightness(0.9)" />
        <rect x="8" y="35" width="84" height="10" rx="4" fill="var(--cream)" />
        <path d="M6 46 C 6 42, 94 42, 94 46 C 94 72, 6 72, 6 46 Z" fill={color} />
        <ellipse cx="34" cy="20" rx="14" ry="4" fill="white" opacity="0.35" />
      </svg>
    </div>
  );
}
