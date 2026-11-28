/*
 * Animated illustrations of the xv-rosas template, drawn in its tokens (--rose, --rose-light, --rose-dark, --leaf,
 * --leaf-dark, --glass, --gold): roses that open layer by layer once they scroll into view, a garland whose stem
 * draws itself and sways, petals drifting down, and a rose under a glass dome that drops a petal now and then. The
 * motion lives in this template's theme.css.
 */
import type { CSSProperties } from 'react';
import { cn } from '../../../components/ui/styles';
import { useScrollReveal } from '../../../hooks/useScrollReveal';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

/** A petal pointing up from (0, 0), of length l. */
function petal(l: number, w: number): string {
  return `M0 0 C ${-w} ${-l * 0.3}, ${-w * 0.8} ${-l}, 0 ${-l} C ${w * 0.8} ${-l}, ${w} ${-l * 0.3}, 0 0 Z`;
}

/** The layers of a rose seen from above, around (0, 0) and about 60 wide; each opens with a delay of its own. */
function RoseHead({ wait = 0 }: { wait?: number }) {
  return (
    <>
      <g className="ros-layer" style={vars({ wait: wait + 0.5 })}>
        {[0, 72, 144, 216, 288].map((angle) => (
          <path key={angle} d={petal(28, 20)} fill="var(--rose-light)" stroke="var(--rose-dark)" strokeOpacity="0.25" transform={`rotate(${angle})`} />
        ))}
      </g>
      <g className="ros-layer" style={vars({ wait: wait + 0.3 })}>
        {[36, 108, 180, 252, 324].map((angle) => (
          <path key={angle} d={petal(20, 15)} fill="var(--rose)" stroke="var(--rose-dark)" strokeOpacity="0.3" transform={`rotate(${angle})`} />
        ))}
      </g>
      <g className="ros-layer" style={vars({ wait: wait + 0.1 })}>
        <circle r="10" fill="var(--rose-dark)" />
        <path d="M-6 2 C -8 -6, 2 -10, 6 -4 C 9 1, 3 7, -2 5 C -5 3, -3 -2, 1 -1" fill="none" stroke="var(--rose-light)" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </>
  );
}

/** A pointed rose leaf whose stalk is at (0, 0). */
function Leaf() {
  return (
    <>
      <path d="M0 0 C 8 -6, 10 -18, 0 -28 C -10 -18, -8 -6, 0 0 Z" fill="var(--leaf)" />
      <path d="M0 -2 V -24" stroke="var(--leaf-dark)" strokeOpacity="0.5" strokeWidth="1" />
    </>
  );
}

/** A single rose with two leaves, about 100 wide, that opens once it scrolls into view. */
export function Rose({ className, wait = 0 }: { className?: string; wait?: number }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.1);

  return (
    <svg ref={ref} viewBox="-50 -42 100 84" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      <g transform="translate(-14 18) rotate(-120)">
        <Leaf />
      </g>
      <g transform="translate(14 18) rotate(120)">
        <Leaf />
      </g>
      <RoseHead wait={wait} />
    </svg>
  );
}

const GARLAND_ROSES = [
  { x: 52, y: 40, s: 1, wait: 0 },
  { x: 120, y: 30, s: 0.7, wait: 0.3 },
  { x: 28, y: 110, s: 0.75, wait: 0.5 },
];
const GARLAND_LEAVES = [
  { x: 86, y: 34, rot: 70 },
  { x: 150, y: 26, rot: 100 },
  { x: 176, y: 18, rot: 80 },
  { x: 40, y: 76, rot: -30 },
  { x: 22, y: 146, rot: -10 },
  { x: 18, y: 178, rot: 190 },
];

/**
 * A corner garland of roses, 200 × 200, its stem drawing itself from the corner (top left) once it scrolls into view,
 * then swaying. Flip it with CSS for the other corners.
 */
export function Garland({ className, wait = 0 }: { className?: string; wait?: number }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.1);

  return (
    <svg ref={ref} viewBox="0 0 200 200" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      <g className="ros-sway" style={vars({ wait: -wait * 3 })}>
        <path className="ros-draw" d="M0 0 C 40 40, 110 30, 196 12 M0 0 C 40 40, 30 110, 14 196" pathLength={1} fill="none" stroke="var(--leaf-dark)" strokeWidth="2.4" strokeLinecap="round" />
        {GARLAND_LEAVES.map(({ x, y, rot }) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <g className="ros-layer" style={vars({ wait: wait + 0.6 })}>
              <Leaf />
            </g>
          </g>
        ))}
        {GARLAND_ROSES.map(({ x, y, s, wait: delay }) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
            <RoseHead wait={wait + delay + 0.4} />
          </g>
        ))}
      </g>
    </svg>
  );
}

const PETALS = [
  { left: '6%', size: 14, wait: 0, every: 13 },
  { left: '19%', size: 10, wait: -6, every: 11 },
  { left: '33%', size: 16, wait: -9, every: 14 },
  { left: '48%', size: 11, wait: -3, every: 12 },
  { left: '61%', size: 15, wait: -11, every: 15 },
  { left: '75%', size: 12, wait: -5, every: 11.5 },
  { left: '88%', size: 17, wait: -1, every: 13.5 },
];

/** Rose petals drifting and turning down behind the content of their (relative, overflow-hidden) parent. */
export function FallingPetals() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {PETALS.map(({ left, size, wait, every }, index) => (
        <svg
          key={left}
          viewBox="-12 -30 24 32"
          className="ros-fall absolute -top-8"
          style={{ left, width: size, height: size, ...vars({ wait, every, dx: `${index % 2 ? -40 : 40}px` }) }}
        >
          <path d={petal(28, 14)} fill={index % 2 ? 'var(--rose-light)' : 'var(--rose)'} />
        </svg>
      ))}
    </div>
  );
}

/** A rose on its stem under a glass dome on a gold base, opening once it scrolls into view; a petal falls inside every few seconds. */
export function RoseDome({ className }: { className?: string }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.2);

  return (
    <svg ref={ref} viewBox="0 0 160 220" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      <path d="M80 182 C 80 160, 76 140, 80 104" fill="none" stroke="var(--leaf-dark)" strokeWidth="3" />
      <g transform="translate(80 150) rotate(-60)">
        <Leaf />
      </g>
      <g transform="translate(80 132) rotate(60)">
        <Leaf />
      </g>
      <g transform="translate(80 92) scale(0.8)">
        <RoseHead />
      </g>
      <g className="ros-drop">
        <path d={petal(16, 8)} fill="var(--rose)" transform="translate(90 112) rotate(30)" />
      </g>
      <path d="M26 186 V 82 C 26 30, 134 30, 134 82 V 186" fill="var(--glass)" stroke="var(--rose-dark)" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M40 170 V 86 C 40 56, 56 44, 70 40" fill="none" stroke="white" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="30" r="5" fill="var(--gold)" />
      <rect x="14" y="184" width="132" height="12" rx="6" fill="var(--gold)" />
      <rect x="24" y="196" width="112" height="14" rx="4" fill="var(--rose-dark)" />
    </svg>
  );
}
