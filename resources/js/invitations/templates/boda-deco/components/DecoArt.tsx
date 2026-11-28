/*
 * Animated illustrations of the boda-deco template, drawn in its tokens (--gold, --gold-light, --gold-deep,
 * --champagne): an art déco sunburst whose rays unfold once it scrolls into view and then shimmer, a stepped frame
 * that draws itself, two coupes of champagne that clink while their bubbles rise, sparkles that twinkle and a
 * divider with a diamond. The motion lives in this template's theme.css.
 */
import { useId, type CSSProperties } from 'react';
import { cn } from '../../../components/ui/styles';
import { useScrollReveal } from '../../../hooks/useScrollReveal';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

const RAYS = Array.from({ length: 19 }, (_, index) => -90 + index * 10);

/**
 * A half sunburst, 400 × 210, rising from the middle of its bottom edge: long and short rays between three arcs. Its
 * rays unfold from the center once it scrolls into view and then shimmer one after another.
 */
export function Sunburst({ className }: { className?: string }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.15);

  return (
    <svg ref={ref} viewBox="0 0 400 210" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      {RAYS.map((angle, index) => (
        <g key={angle} transform={`rotate(${angle} 200 205)`}>
          <path
            className="deco-ray"
            style={vars({ wait: Math.abs(angle) / 160, shimmer: index * 0.18 })}
            d={index % 2 ? 'M200 205 L 196 60 L 204 60 Z' : 'M200 205 L 194 10 L 206 10 Z'}
            fill="var(--gold)"
          />
        </g>
      ))}
      {[60, 110, 160].map((radius, index) => (
        <path
          key={radius}
          className="deco-draw"
          style={vars({ wait: 0.4 + index * 0.2 })}
          d={`M${200 - radius} 205 A ${radius} ${radius} 0 0 1 ${200 + radius} 205`}
          pathLength={1}
          fill="none"
          stroke="var(--gold-light)"
          strokeWidth={index === 0 ? 2 : 1}
        />
      ))}
      <circle cx="200" cy="205" r="34" fill="var(--gold)" />
      <circle cx="200" cy="205" r="26" fill="none" stroke="var(--gold-deep)" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * A stepped art déco frame that fills its (relative) parent and draws its double line once it scrolls into view.
 * It stretches with its parent; the corner steps keep their size.
 */
export function DecoFrame({ className }: { className?: string }) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>(0.1);
  const corner = 'M0 34 V 14 H 14 V 0 H 34';

  return (
    <div ref={ref} className={cn('pointer-events-none absolute inset-0', isVisible && 'is-visible', className)} aria-hidden="true">
      <span className="deco-line absolute inset-[18px] border border-(--gold)/50" />
      <span className="deco-line absolute inset-[24px] border border-(--gold)/25" style={vars({ wait: 0.2 })} />
      {[
        'top-1 left-1',
        'top-1 right-1 -scale-x-100',
        'bottom-1 left-1 -scale-y-100',
        'right-1 bottom-1 -scale-100',
      ].map((position) => (
        <svg key={position} viewBox="-2 -2 40 40" className={cn('absolute size-10', position)}>
          <path className="deco-draw" d={corner} pathLength={1} fill="none" stroke="var(--gold)" strokeWidth="2" />
          <rect className="deco-pop" x="18" y="18" width="7" height="7" transform="rotate(45 21.5 21.5)" fill="var(--gold)" />
        </svg>
      ))}
    </div>
  );
}

function Coupe({ bubbles }: { bubbles: number[] }) {
  const clipId = useId();

  return (
    <>
      <clipPath id={clipId}>
        <path d="M-30 0 Q -28 26 0 28 Q 28 26 30 0 Z" />
      </clipPath>
      <path d="M-27 6 Q -25 24 0 26 Q 25 24 27 6 Z" fill="var(--champagne)" />
      <g clipPath={`url(#${clipId})`}>
        {bubbles.map((x, index) => (
          <circle key={x} className="deco-bubble" style={vars({ wait: -index * 0.45 })} cx={x} cy="24" r="1.6" fill="var(--gold-light)" />
        ))}
      </g>
      <path d="M-30 0 Q -28 26 0 28 Q 28 26 30 0" fill="none" stroke="var(--gold)" strokeWidth="2" />
      <path d="M-30 0 H 30" stroke="var(--gold)" strokeWidth="1.5" />
      <path d="M0 28 V 62 M-16 64 H 16" stroke="var(--gold)" strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

/** Two coupes of champagne that lean in and clink every few seconds while their bubbles rise, with a spark. */
export function Champagne({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 130" className={className} aria-hidden="true">
      <g transform="translate(68 52)">
        <g className="deco-clink-left">
          <Coupe bubbles={[-14, -4, 8, 16]} />
        </g>
      </g>
      <g transform="translate(132 52)">
        <g className="deco-clink-right">
          <Coupe bubbles={[-12, 0, 10]} />
        </g>
      </g>
      <g className="deco-spark" transform="translate(100 30)">
        <path d="M0 -12 L 2.5 -2.5 L 12 0 L 2.5 2.5 L 0 12 L -2.5 2.5 L -12 0 L -2.5 -2.5 Z" fill="var(--gold-light)" />
      </g>
    </svg>
  );
}

const SPARKLES = [
  { left: '8%', top: '18%', size: 14, wait: 0 },
  { left: '22%', top: '68%', size: 9, wait: -1.3 },
  { left: '38%', top: '10%', size: 11, wait: -2.1 },
  { left: '64%', top: '14%', size: 9, wait: -0.6 },
  { left: '78%', top: '62%', size: 13, wait: -1.8 },
  { left: '90%', top: '24%', size: 10, wait: -2.6 },
];

/** Gold sparkles twinkling over their (relative) parent. */
export function Sparkles() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {SPARKLES.map(({ left, top, size, wait }) => (
        <svg key={`${left}-${top}`} viewBox="-10 -10 20 20" className="deco-twinkle absolute" style={{ left, top, width: size, height: size, ...vars({ wait }) }}>
          <path d="M0 -10 L 1.8 -1.8 L 10 0 L 1.8 1.8 L 0 10 L -1.8 1.8 L -10 0 L -1.8 -1.8 Z" fill="var(--gold-light)" />
        </svg>
      ))}
    </div>
  );
}

/** Two gold lines meeting at a diamond, e.g. under the section titles. */
export function DecoDivider({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 16" className={className} aria-hidden="true">
      <path d="M0 8 H 64 M96 8 H 160" stroke="var(--gold)" strokeWidth="1" />
      <path d="M0 12 H 56 M104 12 H 160" stroke="var(--gold)" strokeOpacity="0.4" strokeWidth="1" />
      <path d="M80 0 L 88 8 L 80 16 L 72 8 Z" fill="var(--gold)" />
      <path d="M80 4 L 84 8 L 80 12 L 76 8 Z" fill="var(--gold-deep)" />
      <circle cx="66" cy="8" r="2" fill="var(--gold)" />
      <circle cx="94" cy="8" r="2" fill="var(--gold)" />
    </svg>
  );
}
