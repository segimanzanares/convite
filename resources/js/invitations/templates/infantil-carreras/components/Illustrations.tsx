import { useId, type CSSProperties } from 'react';
import './motion.css';

/*
 * The race party's own illustrations, drawn flat: a race car carrying the child's age as its number, a checkered
 * flag, a traffic light, a trophy, a traffic cone, a stack of tires and a garland of pennants. The car is painted in
 * the primary color, so a custom color repaints it. Their parts move on their own (motion.css): the wheels spin, the
 * car bounces and puffs smoke, the flags wave, the lights cycle and the trophy shines.
 */

/** The accent, read from the theme so a custom primary color repaints the art. */
const RED = 'var(--primary)';
const YELLOW = 'var(--racing-yellow)';
const ASPHALT = '#1f2430';

/** A checkerboard of black and white squares, laid over a shape filled with `url(#id)`. */
function CheckerPattern({ id, size = 12 }: { id: string; size?: number }) {
  return (
    <pattern id={id} width={size * 2} height={size * 2} patternUnits="userSpaceOnUse">
      <rect width={size * 2} height={size * 2} fill="#ffffff" />
      <rect width={size} height={size} fill={ASPHALT} />
      <rect x={size} y={size} width={size} height={size} fill={ASPHALT} />
    </pattern>
  );
}

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="19" fill={ASPHALT} />
      <circle cx={cx} cy={cy} r="10.5" fill="#cfd4de" />
      <g className="carreras-spin">
        {[0, 72, 144, 216, 288].map((angle) => (
          <path key={angle} d={`M${cx} ${cy} L${cx} ${cy - 9}`} stroke="#8a91a1" strokeWidth="3" strokeLinecap="round" transform={`rotate(${angle} ${cx} ${cy})`} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r="3.5" fill={ASPHALT} />
    </g>
  );
}

/** A side view of a rounded race car facing right, with racing stripes, a spoiler and the age as its number. */
export function RaceCar({ className, number, style }: { className?: string; number?: number | string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 240 124" className={className} style={style} aria-hidden="true">
      <ellipse cx="124" cy="116" rx="104" ry="6" fill="#000000" opacity="0.14" />
      {[0, 1, 2].map((index) => (
        <circle key={index} className="carreras-puff" cx="12" cy="88" r="7" fill="#d9dde5" style={{ animationDelay: `${index * -0.5}s` }} />
      ))}
      <g className="carreras-body">
        <path d="M30 52 L26 66 M36 52 L44 64" stroke={ASPHALT} strokeWidth="4" strokeLinecap="round" />
        <rect x="14" y="44" width="34" height="9" rx="4" fill={ASPHALT} />
        <path
          d="M18 84 C 18 70 26 62 40 60 L 70 56 C 84 36 104 30 130 30 C 152 30 168 40 180 54 L 212 60 C 226 62 232 72 232 84 L 232 90 C 232 94 229 96 225 96 H 25 C 21 96 18 94 18 90 Z"
          fill={RED}
        />
        <path d="M86 56 C 96 43 110 38 128 38 C 146 38 158 44 166 56 Z" fill="#a9dcf7" />
        <path d="M96 52 C 104 45 112 42 122 42" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.8" />
        <path d="M128 38 V56" stroke={RED} strokeWidth="4" />
        <path d="M24 70 H226" stroke={YELLOW} strokeWidth="5" strokeLinecap="round" />
        <path d="M22 80 H228" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
        <circle cx="132" cy="76" r="17" fill="#ffffff" stroke={ASPHALT} strokeWidth="3" />
        {number !== undefined && (
          <text x="132" y="83.5" textAnchor="middle" fontFamily="'Racing Sans One', 'Exo 2', sans-serif" fontSize="21" fill={ASPHALT}>
            {number}
          </text>
        )}
        <ellipse cx="224" cy="70" rx="6" ry="4.5" fill="#fff3b0" />
        <path d="M60 58 C 70 56, 76 50, 82 44" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.35" />
      </g>
      <Wheel cx={64} cy={96} />
      <Wheel cx={190} cy={96} />
    </svg>
  );
}

/** A checkered flag on its pole, its cloth waving. `flip` mirrors it, for a pair crossed over something. */
export function CheckeredFlag({ className, flip = false }: { className?: string; flip?: boolean }) {
  const checks = useId();

  return (
    <svg viewBox="0 0 120 120" className={className} style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
      <defs>
        <CheckerPattern id={checks} size={10} />
      </defs>
      <path d="M14 116 L22 6" stroke={ASPHALT} strokeWidth="5" strokeLinecap="round" />
      <circle cx="22" cy="6" r="5" fill={YELLOW} />
      <g className="carreras-cloth">
        <path d="M22 10 C 46 2, 66 20, 110 10 L 106 64 C 66 74, 46 56, 19 64 Z" fill={`url(#${checks})`} stroke={ASPHALT} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** A horizontal traffic light whose lamps turn on in turn: red, yellow, green. */
export function TrafficLight({ className }: { className?: string }) {
  const lamps = [
    { cx: 40, color: '#ff4b3e' },
    { cx: 80, color: '#ffc22e' },
    { cx: 120, color: '#35d07f' },
  ];

  return (
    <svg viewBox="0 0 160 70" className={className} aria-hidden="true">
      <path d="M80 62 V70" stroke={ASPHALT} strokeWidth="6" />
      <rect x="4" y="4" width="152" height="58" rx="18" fill={ASPHALT} />
      {lamps.map((lamp, index) => (
        <g key={lamp.cx}>
          <circle cx={lamp.cx} cy="33" r="15" fill="#3a4152" />
          <circle className={`carreras-lamp carreras-lamp-${index + 1}`} cx={lamp.cx} cy="33" r="15" fill={lamp.color} />
          <path d={`M${lamp.cx - 18} 14 h36`} stroke="#3a4152" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

/** A golden trophy cup on an asphalt base, with a glint that comes and goes. */
export function Trophy({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 150" className={className} aria-hidden="true">
      <path d="M30 24 C 4 24 4 64 40 66" fill="none" stroke="#e0a21a" strokeWidth="9" strokeLinecap="round" />
      <path d="M110 24 C 136 24 136 64 100 66" fill="none" stroke="#e0a21a" strokeWidth="9" strokeLinecap="round" />
      <path d="M24 12 H116 V44 C 116 78 96 96 70 96 C 44 96 24 78 24 44 Z" fill={YELLOW} />
      <path d="M24 12 H116 V20 H24 Z" fill="#e0a21a" />
      <path d="M38 28 C 38 54 46 72 58 82" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
      <path d="M62 96 H78 L82 116 H58 Z" fill="#e0a21a" />
      <rect x="38" y="114" width="64" height="12" rx="4" fill={YELLOW} />
      <rect x="30" y="124" width="80" height="22" rx="5" fill={ASPHALT} />
      <path
        className="carreras-glint"
        d="M100 26 C 101 32, 102 33, 108 34 C 102 35, 101 36, 100 42 C 99 36, 98 35, 92 34 C 98 33, 99 32, 100 26 Z"
        fill="#ffffff"
      />
    </svg>
  );
}

/** An orange traffic cone with white bands. */
export function Cone({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 70" className={className} style={style} aria-hidden="true">
      <rect x="4" y="60" width="52" height="8" rx="3" fill="#e2571a" />
      <path d="M24 4 H36 L50 60 H10 Z" fill="#ff7a2e" />
      <path d="M20 22 H40 L43 34 H17 Z M14 44 H46 L48.5 52 H11.5 Z" fill="#ffffff" />
    </svg>
  );
}

/** A stack of three tires, the top one painted with a stripe. */
export function TireStack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 90" className={className} aria-hidden="true">
      {[66, 42, 18].map((y, index) => (
        <g key={y}>
          <rect x="6" y={y} width="68" height="22" rx="11" fill={ASPHALT} />
          <rect x="6" y={y + 8} width="68" height="5" fill={index === 2 ? RED : '#3a4152'} />
          <ellipse cx="40" cy={y + 2} rx="18" ry="3" fill="#3a4152" />
        </g>
      ))}
    </svg>
  );
}

/** The garland's pennants, in turn checkered, red and yellow. */
const FLAGS = ['checks', RED, YELLOW] as const;

/**
 * A string of pennants hanging across the top of the hero. It keeps its proportions (the checks stay square) and
 * narrow screens crop its ends.
 */
export function Bunting({ className }: { className?: string }) {
  const checks = useId();
  const count = 11;
  const width = 1000;

  return (
    <svg viewBox={`0 0 ${width} 90`} preserveAspectRatio="xMidYMin slice" overflow="visible" className={className} aria-hidden="true">
      <defs>
        <CheckerPattern id={checks} size={7} />
      </defs>
      <path d={`M0 6 Q${width / 2} 56 ${width} 6`} fill="none" stroke={ASPHALT} strokeWidth="2.5" opacity="0.55" />
      {Array.from({ length: count }, (_, index) => {
        const x = 40 + index * ((width - 80) / (count - 1));
        const t = x / width;
        const y = 6 + 4 * 25 * t * (1 - t);
        const flag = FLAGS[index % FLAGS.length];
        return (
          <path
            key={index}
            className="carreras-flag"
            d={`M${x - 28} ${y} L${x + 28} ${y} L${x} ${y + 56} Z`}
            fill={flag === 'checks' ? `url(#${checks})` : flag}
            stroke={flag === 'checks' ? ASPHALT : 'none'}
            strokeWidth="1.5"
            style={{ animationDelay: `${index * -0.3}s` }}
          />
        );
      })}
    </svg>
  );
}
