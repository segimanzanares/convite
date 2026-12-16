/*
 * Animated illustrations of the xv-perla template, drawn in its tokens (--pearl, --pearl-shade, --pearl-sheen,
 * --butterfly, --butterfly-light, --butterfly-dark, --gold): pearls that pop in one after another on a string that
 * draws itself once they scroll into view, paper butterflies like the ones of the hero video that flap and drift
 * across a section, and an open shell whose pearl shimmers. The motion lives in this template's theme.css.
 */
import { useId, type CSSProperties } from 'react';
import { cn } from '../../../components/ui/styles';
import { useScrollReveal } from '../../../hooks/useScrollReveal';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

/** The gradient every pearl of one drawing shares: pearly white with a blush sheen and a shaded rim. */
function PearlGradient({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={id} cx="0.36" cy="0.32" r="0.75">
        <stop offset="0" stopColor="white" />
        <stop offset="0.35" stopColor="var(--pearl)" />
        <stop offset="0.8" stopColor="var(--pearl-sheen)" />
        <stop offset="1" stopColor="var(--pearl-shade)" />
      </radialGradient>
    </defs>
  );
}

/** A pearl of radius r at (x, y) with its highlight, popping in after `wait` seconds. */
function PearlBead({ x, y, r, fill, wait = 0 }: { x: number; y: number; r: number; fill: string; wait?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="prl-pop" style={vars({ wait })}>
        <circle r={r} fill={`url(#${fill})`} stroke="var(--pearl-shade)" strokeOpacity="0.7" strokeWidth={Math.max(0.6, r * 0.06)} />
        <ellipse cx={-r * 0.32} cy={-r * 0.38} rx={r * 0.28} ry={r * 0.18} fill="white" opacity="0.85" transform="rotate(-30)" />
      </g>
    </g>
  );
}

/** A single pearl, about 100 wide, that pops in once it scrolls into view. */
export function Pearl({ className, wait = 0 }: { className?: string; wait?: number }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.1);
  const id = useId();

  return (
    <svg ref={ref} viewBox="-50 -50 100 100" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      <PearlGradient id={id} />
      <PearlBead x={0} y={0} r={44} fill={id} wait={wait} />
    </svg>
  );
}

const STRAND = Array.from({ length: 9 }, (_, index) => {
  const t = index / 8;
  return { x: 10 + t * 180, y: 10 + Math.sin(t * Math.PI) * 26, r: index === 4 ? 9 : 6 + Math.sin(t * Math.PI) * 1.5 };
});

/** A strand of pearls hanging in an arc, 200 × 50: its string draws itself and the pearls pop in from the middle out. */
export function PearlStrand({ className }: { className?: string }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.1);
  const id = useId();

  return (
    <svg ref={ref} viewBox="0 0 200 50" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      <PearlGradient id={id} />
      <path className="prl-draw" d="M10 10 Q 100 62, 190 10" pathLength={1} fill="none" stroke="var(--gold)" strokeWidth="1" />
      {STRAND.map(({ x, y, r }, index) => (
        <PearlBead key={x} x={x} y={y} r={r} fill={id} wait={0.25 + Math.abs(index - 4) * 0.09} />
      ))}
    </svg>
  );
}

/** A paper butterfly seen from above, about 60 wide, its wings flapping around the body. */
export function Butterfly({ className, style, tone = 'var(--butterfly)' }: { className?: string; style?: CSSProperties; tone?: string }) {
  return (
    <svg viewBox="-32 -26 64 52" className={className} style={style} aria-hidden="true">
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <g className="prl-wing">
            <path d="M0 -2 C 6 -22, 30 -26, 28 -8 C 27 0, 12 2, 0 0 Z" fill={tone} />
            <path d="M0 1 C 10 2, 24 6, 20 18 C 16 26, 4 16, 0 4 Z" fill={tone} opacity="0.85" />
            <path d="M0 -2 C 6 -22, 30 -26, 28 -8" fill="none" stroke="var(--butterfly-dark)" strokeOpacity="0.25" strokeWidth="1" />
          </g>
        </g>
      ))}
      <rect x="-1.4" y="-10" width="2.8" height="22" rx="1.4" fill="var(--butterfly-dark)" />
    </svg>
  );
}

const FLIGHTS = [
  { left: '8%', top: '70%', size: 34, wait: 0, every: 16, tone: 'var(--butterfly)' },
  { left: '72%', top: '82%', size: 26, wait: -5, every: 19, tone: 'var(--butterfly-light)' },
  { left: '38%', top: '90%', size: 30, wait: -11, every: 17, tone: 'var(--butterfly)' },
  { left: '86%', top: '60%', size: 22, wait: -8, every: 21, tone: 'var(--butterfly-light)' },
];

/** Paper butterflies fluttering up across their (relative, overflow-hidden) parent, behind its content. */
export function FlyingButterflies() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {FLIGHTS.map(({ left, top, size, wait, every, tone }, index) => (
        <div key={left} className="prl-fly absolute" style={{ left, top, ...vars({ wait, every, dx: `${index % 2 ? -60 : 60}px` }) }}>
          <Butterfly tone={tone} style={{ width: size, ...vars({ flap: 0.32 + index * 0.05 }) }} />
        </div>
      ))}
    </div>
  );
}

/** An open shell on a gold rim, 160 × 140, whose pearl pops in once it scrolls into view and then shimmers. */
export function PearlShell({ className }: { className?: string }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.2);
  const id = useId();
  const ridges = Array.from({ length: 9 }, (_, index) => -64 + index * 16);

  return (
    <svg ref={ref} viewBox="0 0 160 140" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      <PearlGradient id={id} />
      <path d="M80 68 L 18 30 C 26 4, 134 4, 142 30 Z" fill="var(--butterfly-light)" stroke="var(--gold)" strokeWidth="1.5" />
      {ridges.map((angle) => (
        <path key={angle} d="M80 68 L 80 12" stroke="var(--gold)" strokeOpacity="0.5" strokeWidth="1" transform={`rotate(${angle * 0.8} 80 68)`} />
      ))}
      <path d="M14 82 C 14 132, 146 132, 146 82 C 120 92, 40 92, 14 82 Z" fill="var(--butterfly)" stroke="var(--gold)" strokeWidth="1.5" />
      <path d="M14 82 C 40 92, 120 92, 146 82" fill="none" stroke="var(--gold)" strokeWidth="3" />
      <g className="prl-shimmer">
        <PearlBead x={80} y={74} r={20} fill={id} wait={0.3} />
      </g>
    </svg>
  );
}
