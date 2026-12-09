import { useId, type CSSProperties } from 'react';
import './motion.css';

/*
 * The polka-dot party's own illustrations, drawn flat: a bow, balloons, a cupcake with its candle, a gift box, a heart
 * and a bunting garland, all in the primary color (so a custom color repaints them) sprinkled with white dots. Their
 * parts move on their own (motion.css): the bow's loops flutter, the candle flickers, the gift's lid hops and the
 * pennants swing.
 */

/** The accent, read from the theme so a custom primary color repaints the art. */
const RED = 'var(--primary)';
const PINK = '#ffc2cf';
const INK = '#231a1d';

/** White dots on a staggered grid, laid over a shape filled with `url(#id)`. */
function DotPattern({ id, size = 18, radius = 3.6, color = '#ffffff' }: { id: string; size?: number; radius?: number; color?: string }) {
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
      <circle cx={size / 4} cy={size / 4} r={radius} fill={color} />
      <circle cx={(size * 3) / 4} cy={(size * 3) / 4} r={radius} fill={color} />
    </pattern>
  );
}

/** A shape in a solid color with the dots laid over it. */
function Dotted({ d, fill, dots, className, style }: { d: string; fill: string; dots: string; className?: string; style?: CSSProperties }) {
  return (
    <g className={className} style={style}>
      <path d={d} fill={fill} />
      <path d={d} fill={`url(#${dots})`} />
    </g>
  );
}

const BOW_LEFT = 'M100 60 C 80 30, 40 2, 18 18 C 0 32, 4 80, 30 94 C 56 106, 84 86, 100 60 Z';
const BOW_RIGHT = 'M100 60 C 120 30, 160 2, 182 18 C 200 32, 196 80, 170 94 C 144 106, 116 86, 100 60 Z';

/** A big polka-dot bow whose loops flutter around the knot. */
export function Bow({ className, color = RED }: { className?: string; color?: string }) {
  const dots = useId();

  return (
    <svg viewBox="0 0 200 112" className={className} aria-hidden="true">
      <defs>
        <DotPattern id={dots} size={22} radius={4.4} />
      </defs>
      <g className="lunares-loop-left">
        <Dotted d={BOW_LEFT} fill={color} dots={dots} />
        <path d="M92 60 C 74 46, 46 38, 30 50" fill="none" stroke="#000000" strokeOpacity="0.16" strokeWidth="4" strokeLinecap="round" />
        <path d="M24 30 C 32 20, 44 16, 54 18" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g className="lunares-loop-right">
        <Dotted d={BOW_RIGHT} fill={color} dots={dots} />
        <path d="M108 60 C 126 46, 154 38, 170 50" fill="none" stroke="#000000" strokeOpacity="0.16" strokeWidth="4" strokeLinecap="round" />
      </g>
      <rect x="82" y="40" width="36" height="42" rx="15" fill={color} />
      <rect x="82" y="40" width="36" height="42" rx="15" fill="#000000" fillOpacity="0.12" />
      <circle cx="94" cy="52" r="4" fill="#ffffff" opacity="0.85" />
      <circle cx="106" cy="68" r="4" fill="#ffffff" opacity="0.85" />
    </svg>
  );
}

const BALLOON = 'M40 4 C 18 4 6 22 6 42 C 6 64 24 82 40 86 C 56 82 74 64 74 42 C 74 22 62 4 40 4 Z';

/** A balloon on its string, solid or with dots. */
export function Balloon({
  className,
  style,
  color = RED,
  dotted = true,
}: {
  className?: string;
  style?: CSSProperties;
  color?: string;
  dotted?: boolean;
}) {
  const dots = useId();

  return (
    <svg viewBox="0 0 80 170" className={className} style={style} aria-hidden="true">
      <defs>
        <DotPattern id={dots} size={16} radius={3} />
      </defs>
      <path d="M40 90 C 34 108 46 122 38 138 C 32 150 42 160 40 170" fill="none" stroke="#8a5d67" strokeWidth="1.6" />
      <path d="M34 92 L40 84 L46 92 Z" fill={color} />
      {dotted ? <Dotted d={BALLOON} fill={color} dots={dots} /> : <path d={BALLOON} fill={color} />}
      <ellipse cx="25" cy="26" rx="6" ry="12" fill="#ffffff" opacity="0.45" transform="rotate(-25 25 26)" />
    </svg>
  );
}

const HEART = 'M50 88 C 20 66 4 48 4 28 C 4 12 16 2 30 2 C 40 2 46 8 50 16 C 54 8 60 2 70 2 C 84 2 96 12 96 28 C 96 48 80 66 50 88 Z';

/** A heart, solid or with dots. */
export function Heart({
  className,
  style,
  color = RED,
  dotted = false,
}: {
  className?: string;
  style?: CSSProperties;
  color?: string;
  dotted?: boolean;
}) {
  const dots = useId();

  return (
    <svg viewBox="0 0 100 92" className={className} style={style} aria-hidden="true">
      <defs>
        <DotPattern id={dots} size={20} radius={3.6} />
      </defs>
      {dotted ? <Dotted d={HEART} fill={color} dots={dots} /> : <path d={HEART} fill={color} />}
      <path d="M18 22 C 20 14, 26 10, 32 10" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

const SPRINKLES = [
  [42, 90, 20, '#ffd34d'], [58, 78, -30, '#7fd1c7'], [80, 74, 40, '#ffd34d'], [96, 88, -15, '#7fd1c7'], [70, 92, 70, INK], [50, 102, -50, INK], [88, 100, 10, '#ffd34d'],
] as const;

/** A polka-dot cupcake with pink frosting, sprinkles and a lit candle. */
export function Cupcake({ className }: { className?: string }) {
  const dots = useId();
  const wrapper = 'M28 112 L42 166 H98 L112 112 Z';

  return (
    <svg viewBox="0 0 140 170" className={className} aria-hidden="true">
      <defs>
        <DotPattern id={dots} size={16} radius={3.2} />
      </defs>
      <Dotted d={wrapper} fill={RED} dots={dots} />
      <path d="M56 112 L60 166 M84 112 L80 166" stroke="#000000" strokeOpacity="0.12" strokeWidth="3" />
      <path
        d="M22 116 C 10 116 8 96 24 92 C 20 74 40 64 54 72 C 58 54 82 54 86 72 C 100 64 120 74 116 92 C 132 96 130 116 118 116 Z"
        fill={PINK}
        stroke="#f3a9ba"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M36 88 C 42 80, 50 78, 58 80" fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="4" strokeLinecap="round" />
      {SPRINKLES.map(([x, y, angle, color], index) => (
        <rect key={index} x={x - 5} y={y - 1.6} width="10" height="3.2" rx="1.6" fill={color} transform={`rotate(${angle} ${x} ${y})`} />
      ))}
      <rect x="65" y="30" width="10" height="34" rx="3" fill="#ffffff" stroke="#f3a9ba" strokeWidth="2" />
      <path d="M65 38 L75 34 M65 48 L75 44 M65 58 L75 54" stroke={RED} strokeWidth="3" />
      <g className="lunares-flame">
        <path d="M70 6 C 62 16 62 24 70 28 C 78 24 78 16 70 6 Z" fill="#ffc83d" />
        <path d="M70 14 C 67 19 67 23 70 25 C 73 23 73 19 70 14 Z" fill="#fff3b0" />
      </g>
    </svg>
  );
}

/** A polka-dot gift box whose lid hops now and then. */
export function GiftBox({ className }: { className?: string }) {
  const dots = useId();
  const box = 'M24 70 H116 V140 a6 6 0 0 1 -6 6 H30 a6 6 0 0 1 -6 -6 Z';
  const lid = 'M16 50 H124 a6 6 0 0 1 6 6 V68 a4 4 0 0 1 -4 4 H14 a4 4 0 0 1 -4 -4 V56 a6 6 0 0 1 6 -6 Z';

  return (
    <svg viewBox="0 0 140 150" className={className} aria-hidden="true">
      <defs>
        <DotPattern id={dots} size={18} radius={3.4} />
      </defs>
      <Dotted d={box} fill={RED} dots={dots} />
      <rect x="62" y="70" width="16" height="76" fill={PINK} />
      <rect x="24" y="70" width="92" height="8" fill="#000000" fillOpacity="0.12" />
      <g className="lunares-lid">
        <Dotted d={lid} fill={RED} dots={dots} />
        <rect x="62" y="50" width="16" height="22" fill={PINK} />
        <path d="M70 50 C 56 30 34 24 36 40 C 38 52 58 52 70 50 Z" fill={PINK} stroke="#f3a9ba" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M70 50 C 84 30 106 24 104 40 C 102 52 82 52 70 50 Z" fill={PINK} stroke="#f3a9ba" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="70" cy="48" r="7" fill={PINK} stroke="#f3a9ba" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

/** The pennants of the garland, in turn red, pink and black, each with its dots. */
const FLAGS = [
  { fill: RED, dot: '#ffffff' },
  { fill: PINK, dot: '#ffffff' },
  { fill: INK, dot: '#ffffff' },
];

/**
 * A string of polka-dot pennants hanging across the top of the hero. It keeps its proportions (the dots stay round)
 * and narrow screens crop its ends.
 */
export function Bunting({ className }: { className?: string }) {
  const dots = useId();
  const count = 11;
  const width = 1000;

  return (
    <svg viewBox={`0 0 ${width} 90`} preserveAspectRatio="xMidYMin slice" overflow="visible" className={className} aria-hidden="true">
      <defs>
        <DotPattern id={dots} size={14} radius={2.6} />
      </defs>
      <path d={`M0 6 Q${width / 2} 56 ${width} 6`} fill="none" stroke={INK} strokeWidth="2.5" opacity="0.55" />
      {Array.from({ length: count }, (_, index) => {
        const x = 40 + index * ((width - 80) / (count - 1));
        const t = x / width;
        const y = 6 + 4 * 25 * t * (1 - t);
        const flag = FLAGS[index % FLAGS.length];
        const d = `M${x - 28} ${y} L${x + 28} ${y} L${x} ${y + 56} Z`;
        return (
          <g key={index} className="lunares-flag" style={{ animationDelay: `${index * -0.3}s` }}>
            <path d={d} fill={flag.fill} />
            <path d={d} fill={`url(#${dots})`} />
          </g>
        );
      })}
    </svg>
  );
}
