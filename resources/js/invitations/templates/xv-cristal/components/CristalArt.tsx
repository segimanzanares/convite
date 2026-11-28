/*
 * Animated illustrations of the xv-cristal template, drawn in its tokens (--ice, --ice-light, --ice-deep, --silver, --flame,
 * --sparkle): a crystal chandelier that sways from its chain while its drops twinkle, snowflakes that fall turning,
 * sparkles that glint, a snowflake for the titles and a frame cut as a hexagon of ice. The motion lives in this
 * template's theme.css.
 */
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../../../components/ui/styles';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

/** A six-armed snowflake around (0, 0), about 40 wide, in the current color. */
function Flake() {
  return (
    <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
      {Array.from({ length: 6 }, (_, index) => (
        <g key={index} transform={`rotate(${index * 60})`}>
          <path d="M0 0 V -18 M0 -8 l -5 -5 M0 -8 l 5 -5 M0 -14 l -3.5 -3.5 M0 -14 l 3.5 -3.5" />
        </g>
      ))}
    </g>
  );
}

/** A snowflake, e.g. for the section titles and the program. */
export function Snowflake({ className }: { className?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true">
      <Flake />
    </svg>
  );
}

const DROPS = [
  { x: 40, y: 124, len: 26, wait: 0 },
  { x: 62, y: 134, len: 34, wait: -0.8 },
  { x: 84, y: 140, len: 40, wait: -1.6 },
  { x: 100, y: 142, len: 48, wait: -0.4 },
  { x: 116, y: 140, len: 40, wait: -1.2 },
  { x: 138, y: 134, len: 34, wait: -2 },
  { x: 160, y: 124, len: 26, wait: -0.6 },
];

/** A crystal chandelier, 200 × 230, hanging from the top center of its box: it sways and its drops twinkle. */
export function Chandelier({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 230" className={className} aria-hidden="true">
      <g className="cri-sway">
        <path d="M100 0 V 52" stroke="var(--silver)" strokeWidth="2.4" strokeDasharray="5 3" />
        <path d="M84 52 H 116 L 108 66 H 92 Z" fill="var(--silver)" />
        <path d="M30 104 C 40 128, 160 128, 170 104" fill="none" stroke="var(--silver)" strokeWidth="4" strokeLinecap="round" />
        <path d="M100 66 V 120 M100 80 C 70 82, 46 92, 38 104 M100 80 C 130 82, 154 92, 162 104" fill="none" stroke="var(--silver)" strokeWidth="3" strokeLinecap="round" />
        {[30, 65, 100, 135, 170].map((x, index) => (
          <g key={x} transform={`translate(${x} ${index === 2 ? 92 : index % 4 === 0 ? 88 : 96})`}>
            <rect x="-4" y="-16" width="8" height="16" rx="2" fill="var(--ice-light)" stroke="var(--silver)" />
            <path className="cri-flame" style={vars({ wait: -index * 0.3 })} d="M0 -28 C 4 -22, 4 -18, 0 -16 C -4 -18, -4 -22, 0 -28 Z" fill="var(--flame)" />
          </g>
        ))}
        {DROPS.map(({ x, y, len, wait }) => (
          <g key={x}>
            <path d={`M${x} ${y - 10} V ${y + len - 12}`} stroke="var(--silver)" strokeWidth="0.8" />
            <path
              className="cri-twinkle"
              style={vars({ wait })}
              d={`M${x} ${y + len - 14} l 6 10 l -6 12 l -6 -12 Z`}
              fill="var(--ice)"
              stroke="var(--ice-deep)"
              strokeWidth="0.8"
            />
          </g>
        ))}
        <path d="M100 196 l 9 14 l -9 18 l -9 -18 Z" fill="var(--ice)" stroke="var(--ice-deep)" strokeWidth="1" className="cri-twinkle" />
      </g>
    </svg>
  );
}

const SNOW = [
  { left: '4%', size: 16, wait: 0, every: 12 },
  { left: '14%', size: 10, wait: -5, every: 10 },
  { left: '25%', size: 20, wait: -9, every: 14 },
  { left: '37%', size: 12, wait: -2, every: 11 },
  { left: '50%', size: 15, wait: -7, every: 13 },
  { left: '62%', size: 9, wait: -4, every: 9.5 },
  { left: '73%', size: 18, wait: -11, every: 15 },
  { left: '84%', size: 11, wait: -1, every: 10.5 },
  { left: '94%', size: 14, wait: -6, every: 12.5 },
];

/** Snowflakes falling and turning behind the content of their (relative, overflow-hidden) parent. */
export function Snowfall({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 text-(--ice)', className)} aria-hidden="true">
      {SNOW.map(({ left, size, wait, every }, index) => (
        <svg
          key={left}
          viewBox="-20 -20 40 40"
          className="cri-fall absolute -top-6"
          style={{ left, width: size, height: size, ...vars({ wait, every, dx: `${index % 2 ? -30 : 30}px` }) }}
        >
          <Flake />
        </svg>
      ))}
    </div>
  );
}

const GLINTS = [
  { left: '10%', top: '20%', size: 14, wait: 0 },
  { left: '86%', top: '16%', size: 18, wait: -1.1 },
  { left: '18%', top: '74%', size: 12, wait: -2 },
  { left: '80%', top: '70%', size: 14, wait: -0.6 },
];

/** Four-pointed sparkles glinting over their (relative) parent. */
export function Glints() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {GLINTS.map(({ left, top, size, wait }) => (
        <svg key={`${left}-${top}`} viewBox="-10 -10 20 20" className="cri-glint absolute" style={{ left, top, width: size, height: size, ...vars({ wait }) }}>
          <path d="M0 -10 L 1.6 -1.6 L 10 0 L 1.6 1.6 L 0 10 L -1.6 1.6 L -10 0 L -1.6 -1.6 Z" fill="var(--sparkle)" stroke="var(--ice-deep)" strokeWidth="0.4" />
        </svg>
      ))}
    </div>
  );
}

/** Content cut as a pointy-top hexagon with an icy rim; a light sweeps across it now and then. */
export function IceHexagon({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('cri-hex relative bg-[linear-gradient(135deg,var(--ice-light),var(--ice-deep),var(--ice-light))] p-1.5', className)}>
      <div className="cri-hex cri-shine relative size-full overflow-hidden bg-(--card)">{children}</div>
    </div>
  );
}
