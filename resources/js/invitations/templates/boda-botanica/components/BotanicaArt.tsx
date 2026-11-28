/*
 * Animated illustrations of the boda-botanica template, drawn in its tokens (--leaf, --leaf-light, --leaf-dark, --stem,
 * --bloom, --berry): eucalyptus branches whose stem draws itself and whose leaves sprout one by one once they scroll
 * into view and then sway, a wreath that grows from the bottom up around the monogram, a sprout that grows out of a
 * terracotta pot and the leaves that drift down the hero. The motion lives in this template's theme.css.
 */
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../../../components/ui/styles';
import { useScrollReveal } from '../../../hooks/useScrollReveal';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

/** A round eucalyptus leaf of radius r, its stalk at (0, 0) and its body above it. */
function Leaf({ r, fill }: { r: number; fill: string }) {
  return (
    <>
      <path d={`M0 0 L0 ${-r * 0.5}`} stroke="var(--stem)" strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="0" cy={-r * 1.25} rx={r * 0.86} ry={r} fill={fill} />
      <path d={`M0 ${-r * 0.4} Q ${r * 0.12} ${-r * 1.25} 0 ${-r * 2.05}`} fill="none" stroke="var(--leaf-dark)" strokeOpacity="0.35" strokeWidth="0.9" />
    </>
  );
}

const BRANCH_LEAVES = [
  { x: 68, y: 292, r: 13, rot: -62 },
  { x: 70, y: 280, r: 12, rot: 58 },
  { x: 73, y: 240, r: 14, rot: -55 },
  { x: 76, y: 228, r: 13, rot: 64 },
  { x: 77, y: 190, r: 13, rot: -60 },
  { x: 75, y: 176, r: 12, rot: 56 },
  { x: 68, y: 140, r: 12, rot: -58 },
  { x: 67, y: 128, r: 11, rot: 60 },
  { x: 70, y: 96, r: 11, rot: -52 },
  { x: 74, y: 84, r: 10, rot: 58 },
  { x: 77, y: 52, r: 9, rot: -45 },
  { x: 78, y: 42, r: 8.5, rot: 50 },
  { x: 78, y: 14, r: 7, rot: 6 },
];

/**
 * An eucalyptus branch, about 140 × 320: once it scrolls into view its stem draws itself and its leaves sprout from
 * the bottom up; then it sways from its base. `wait` offsets the sway, so two branches don't move in step.
 */
export function Branch({ className, wait = 0 }: { className?: string; wait?: number }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.2);

  return (
    <svg ref={ref} viewBox="0 0 140 320" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      <g className="bot-sway" style={vars({ origin: '70px 316px', wait, every: 7 })}>
        <path
          className="bot-draw"
          d="M70 316 C 64 250, 82 200, 72 150 C 62 105, 80 60, 78 8"
          pathLength={1}
          fill="none"
          stroke="var(--stem)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {BRANCH_LEAVES.map(({ x, y, r, rot }, index) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <g className="bot-leaf" style={vars({ wait: 0.35 + index * 0.11 })}>
              <Leaf r={r} fill={index % 3 === 1 ? 'var(--leaf-light)' : 'var(--leaf)'} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

const WREATH_RADIUS = 64;
const WREATH_LEAVES = Array.from({ length: 30 }, (_, index) => 32 + index * 10).filter((angle) => angle <= 328);
const WREATH_BLOOMS = [150, 212, 96, 264];

function polar(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: radius * Math.sin(radians), y: -radius * Math.cos(radians) };
}

/**
 * An open wreath of eucalyptus with terracotta blooms, about 200 wide, that grows from the bottom up on both sides
 * once it scrolls into view. Its children sit in the middle.
 */
export function Wreath({ className, children }: { className?: string; children?: ReactNode }) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>(0.2);
  const top = polar(328, WREATH_RADIUS);
  const topRight = polar(32, WREATH_RADIUS);

  return (
    <div ref={ref} className={cn('relative', isVisible && 'is-visible', className)}>
      <svg viewBox="-100 -100 200 200" className="size-full" aria-hidden="true">
        <path
          className="bot-draw"
          style={vars({ wait: 0.1 })}
          d={`M0 ${WREATH_RADIUS} A ${WREATH_RADIUS} ${WREATH_RADIUS} 0 0 1 ${top.x} ${top.y}`}
          pathLength={1}
          fill="none"
          stroke="var(--stem)"
          strokeWidth="1.6"
        />
        <path
          className="bot-draw"
          style={vars({ wait: 0.1 })}
          d={`M0 ${WREATH_RADIUS} A ${WREATH_RADIUS} ${WREATH_RADIUS} 0 0 0 ${topRight.x} ${topRight.y}`}
          pathLength={1}
          fill="none"
          stroke="var(--stem)"
          strokeWidth="1.6"
        />
        {WREATH_LEAVES.map((angle, index) => (
          <g key={angle} transform={`rotate(${angle}) translate(0 ${-WREATH_RADIUS}) rotate(${(angle < 180 ? -1 : 1) * (index % 2 ? 70 : 115)})`}>
            <g className="bot-leaf" style={vars({ wait: 0.3 + (Math.abs(angle - 180) / 150) * 1.1 })}>
              <Leaf r={index % 2 ? 7 : 8.5} fill={index % 3 === 0 ? 'var(--leaf-light)' : index % 3 === 1 ? 'var(--leaf)' : 'var(--leaf-dark)'} />
            </g>
          </g>
        ))}
        {WREATH_BLOOMS.map((angle, index) => {
          const { x, y } = polar(angle, WREATH_RADIUS);
          return (
            <g key={angle} transform={`translate(${x} ${y})`}>
              <g className="bot-leaf" style={vars({ wait: 1.2 + index * 0.15 })}>
                <circle r="6.5" fill="var(--bloom)" />
                <circle r="2.6" fill="var(--berry)" />
                <circle cx="9" cy="5" r="2.4" fill="var(--berry)" />
                <circle cx="-8" cy="7" r="2" fill="var(--bloom)" />
              </g>
            </g>
          );
        })}
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  );
}

/** A terracotta pot whose sprout grows out of it once it scrolls into view, then sways in the breeze. */
export function Sprout({ className }: { className?: string }) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.3);

  return (
    <svg ref={ref} viewBox="0 0 120 150" className={cn(isVisible && 'is-visible', className)} aria-hidden="true">
      <g className="bot-sway" style={vars({ origin: '60px 96px', every: 5 })}>
        <path className="bot-draw" style={vars({ wait: 0.2 })} d="M60 96 C 60 76, 56 62, 62 30" pathLength={1} fill="none" stroke="var(--stem)" strokeWidth="2.6" strokeLinecap="round" />
        <g transform="translate(59 70) rotate(-58)">
          <g className="bot-leaf" style={vars({ wait: 0.9 })}>
            <Leaf r={11} fill="var(--leaf)" />
          </g>
        </g>
        <g transform="translate(60 54) rotate(56)">
          <g className="bot-leaf" style={vars({ wait: 1.1 })}>
            <Leaf r={10} fill="var(--leaf-light)" />
          </g>
        </g>
        <g transform="translate(62 32) rotate(8)">
          <g className="bot-leaf" style={vars({ wait: 1.3 })}>
            <Leaf r={7} fill="var(--leaf)" />
          </g>
        </g>
      </g>
      <path d="M32 100 H88 L82 144 H38 Z" fill="var(--bloom)" />
      <path d="M32 100 H88 L86 112 H34 Z" fill="var(--berry)" opacity="0.25" />
      <rect x="27" y="90" width="66" height="13" rx="3" fill="var(--bloom)" />
    </svg>
  );
}

const DRIFT = [
  { left: '5%', size: 18, wait: 0, every: 13 },
  { left: '17%', size: 13, wait: -5, every: 11 },
  { left: '29%', size: 20, wait: -9, every: 14 },
  { left: '44%', size: 12, wait: -3, every: 12 },
  { left: '57%', size: 17, wait: -11, every: 15 },
  { left: '70%', size: 14, wait: -6, every: 11.5 },
  { left: '83%', size: 19, wait: -1, every: 13.5 },
  { left: '94%', size: 12, wait: -8, every: 12.5 },
];

/** Leaves drifting and turning down behind the content of their (relative, overflow-hidden) parent. */
export function FallingLeaves() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {DRIFT.map(({ left, size, wait, every }, index) => (
        <svg
          key={left}
          viewBox="-12 -26 24 28"
          className="bot-fall absolute -top-8"
          style={{ left, width: size, height: size, ...vars({ wait, every, dx: `${index % 2 ? -40 : 40}px` }) }}
        >
          <Leaf r={10} fill={index % 2 ? 'var(--leaf-light)' : 'var(--leaf)'} />
        </svg>
      ))}
    </div>
  );
}

/** A small horizontal sprig, e.g. under the section titles. */
export function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 24" className={className} aria-hidden="true">
      <path d="M8 12 H112" stroke="var(--stem)" strokeWidth="1.2" strokeLinecap="round" />
      {[24, 42, 60, 78, 96].map((x, index) => (
        <g key={x}>
          <ellipse cx={x} cy={6} rx={4.6} ry={5.4} fill={index % 2 ? 'var(--leaf-light)' : 'var(--leaf)'} />
          <ellipse cx={x + 8} cy={18} rx={4.6} ry={5.4} fill={index % 2 ? 'var(--leaf)' : 'var(--leaf-light)'} />
        </g>
      ))}
      <circle cx="112" cy="12" r="3" fill="var(--bloom)" />
    </svg>
  );
}
