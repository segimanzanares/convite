/*
 * Animated illustrations of the xv-mariposas template, drawn in its tokens (--wing-a, --wing-b, --wing-c, --wing-spot,
 * --wing-edge, --petal, --petal-heart, --stem): butterflies whose wings flap (one folded in the intro until it opens),
 * butterflies that flutter across their parent, cosmos flowers that bloom once they scroll into view and sway, and a
 * small butterfly for the titles. The motion lives in this template's theme.css.
 */
import type { CSSProperties } from 'react';
import { cn } from '../../../components/ui/styles';
import { useScrollReveal } from '../../../hooks/useScrollReveal';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

/** The left pair of wings, hinged on the body at (0, 0); the right pair is the same one mirrored. */
function Wings({ color }: { color: string }) {
  return (
    <g className="mar-wing">
      <path d="M0 -3 C -9 -34, -46 -40, -45 -14 C -44 3, -15 3, 0 -1 Z" fill={color} stroke="var(--wing-edge)" strokeWidth="1.6" />
      <path d="M0 1 C -9 4, -36 9, -32 27 C -28 39, -8 28, 0 5 Z" fill={color} stroke="var(--wing-edge)" strokeWidth="1.6" />
      <circle cx="-30" cy="-18" r="5.5" fill="var(--wing-spot)" />
      <circle cx="-19" cy="-26" r="3" fill="var(--wing-spot)" opacity="0.7" />
      <circle cx="-20" cy="20" r="4" fill="var(--wing-spot)" />
      <path d="M-4 -4 C -14 -18, -26 -24, -36 -22" fill="none" stroke="var(--wing-edge)" strokeOpacity="0.35" strokeWidth="1" />
    </g>
  );
}

interface ButterflyProps {
  className?: string;
  /** The color of the wings, a token; --wing-a by default. */
  color?: string;
  /** Offsets the flapping, so two butterflies don't move in step. */
  wait?: number;
  /** Seconds per beat of the wings. */
  beat?: number;
}

/** A butterfly seen from above, 100 × 80, its wings flapping. */
export function Butterfly({ className, color = 'var(--wing-a)', wait = 0, beat = 0.9 }: ButterflyProps) {
  return (
    <svg viewBox="-50 -42 100 84" className={className} style={vars({ wait, beat })} aria-hidden="true">
      <Wings color={color} />
      <g transform="scale(-1 1)">
        <Wings color={color} />
      </g>
      <path d="M-1 -8 C -6 -24, -10 -30, -14 -34 M1 -8 C 6 -24, 10 -30, 14 -34" fill="none" stroke="var(--wing-edge)" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="-14" cy="-34" r="2" fill="var(--wing-edge)" />
      <circle cx="14" cy="-34" r="2" fill="var(--wing-edge)" />
      <ellipse cx="0" cy="2" rx="3.2" ry="15" fill="var(--wing-edge)" />
    </svg>
  );
}

const FLIGHTS = [
  { top: '12%', size: 34, color: 'var(--wing-a)', wait: 0, every: 16, dir: 1 },
  { top: '34%', size: 24, color: 'var(--wing-b)', wait: -6, every: 19, dir: -1 },
  { top: '58%', size: 28, color: 'var(--wing-c)', wait: -11, every: 17, dir: 1 },
  { top: '22%', size: 20, color: 'var(--wing-b)', wait: -3, every: 22, dir: -1 },
  { top: '72%', size: 22, color: 'var(--wing-a)', wait: -14, every: 20, dir: -1 },
];

/** Butterflies fluttering across their (relative, overflow-hidden) parent, each at its own height and pace. */
export function FlyingButterflies({ count = FLIGHTS.length }: { count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {FLIGHTS.slice(0, count).map(({ top, size, color, wait, every, dir }) => (
        <div key={`${top}-${size}`} className={cn('absolute', dir > 0 ? 'mar-fly' : 'mar-fly-back')} style={{ top, ...vars({ wait, every }) }}>
          <div className="mar-flutter" style={{ width: size, ...vars({ wait }) }}>
            <Butterfly color={color} wait={wait} beat={0.5} className={cn('w-full', dir > 0 ? 'rotate-[70deg]' : '-rotate-[70deg]')} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** A cosmos flower whose petals open once it scrolls into view, swaying on its stem. */
export function Flower({ className, color = 'var(--petal)', wait = 0, stem = 60 }: { className?: string; color?: string; wait?: number; stem?: number }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.1);

  return (
    <svg ref={ref} viewBox={`-30 -30 60 ${60 + stem}`} className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      <g className="mar-sway" style={vars({ wait: -wait * 2, origin: `30px ${60 + stem}px` })}>
        <path d={`M0 ${30 + stem} Q 6 ${stem / 2 + 10} 0 6`} fill="none" stroke="var(--stem)" strokeWidth="2.2" />
        <path d={`M2 ${stem / 2 + 20} q 12 -6 16 -16 q -12 0 -16 16 Z`} fill="var(--stem)" />
        <g className="mar-bloom" style={vars({ wait })}>
          {Array.from({ length: 8 }, (_, index) => (
            <ellipse key={index} cx="0" cy="-14" rx="7" ry="14" fill={color} transform={`rotate(${index * 45})`} />
          ))}
          <circle r="7" fill="var(--petal-heart)" />
          <circle r="3.4" fill="var(--wing-edge)" opacity="0.35" />
        </g>
      </g>
    </svg>
  );
}

const MEADOW = [
  { left: '2%', w: 'w-12', color: 'var(--petal)', stem: 70, wait: 0.1 },
  { left: '10%', w: 'w-9', color: 'var(--wing-b)', stem: 40, wait: 0.3 },
  { left: '18%', w: 'w-11', color: 'var(--wing-c)', stem: 90, wait: 0.2 },
  { left: '74%', w: 'w-10', color: 'var(--wing-b)', stem: 55, wait: 0.4 },
  { left: '82%', w: 'w-12', color: 'var(--petal)', stem: 85, wait: 0.15 },
  { left: '91%', w: 'w-9', color: 'var(--wing-c)', stem: 45, wait: 0.35 },
];

/** A row of flowers of different heights along the bottom of their (relative) parent, leaving the middle free. */
export function Meadow({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-x-0 bottom-0', className)} aria-hidden="true">
      {MEADOW.map(({ left, w, color, stem, wait }) => (
        <Flower key={left} className={cn('absolute bottom-0', w)} color={color} stem={stem} wait={wait} />
      ))}
    </div>
  );
}
