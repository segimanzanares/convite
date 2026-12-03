/*
 * Animated illustrations of the baby-shower-osito template, drawn in its tokens (--fur, --fur-light, --fur-dark,
 * --cheek, --cloud, --cloud-shade, --stripe-honey, --stripe-sky, --stripe-rose, --basket, --basket-dark, --heart,
 * --star): a teddy bear that floats in a hot-air balloon and waves from its basket, the cradle of the intro (the bear
 * wakes up and waves), the paw prints that walk across the countdown, the bear hugging a beating heart, a bouncing
 * stack of diapers, the clouds that drift across the hero and the bear asleep on a cloud under the moon in the footer.
 * The motion lives in this template's theme.css.
 */
import { useId, type CSSProperties } from 'react';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

/** A heart of size s around (cx, cy), as an SVG path. */
function heartPath(cx: number, cy: number, s: number): string {
  return `M${cx} ${cy + s * 0.9} C ${cx - s * 1.5} ${cy - s * 0.1}, ${cx - s * 0.7} ${cy - s * 1.1}, ${cx} ${cy - s * 0.35} C ${cx + s * 0.7} ${cy - s * 1.1}, ${cx + s * 1.5} ${cy - s * 0.1}, ${cx} ${cy + s * 0.9} Z`;
}

/** A five-pointed star of radius r around (cx, cy). */
function starPath(cx: number, cy: number, r: number): string {
  const points = Array.from({ length: 10 }, (_, index) => {
    const angle = (Math.PI / 5) * index - Math.PI / 2;
    const radius = index % 2 === 0 ? r : r * 0.45;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)} ${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join(' L ')} Z`;
}

type Eyes = 'open' | 'closed' | 'waking';

function OpenEyes({ wait = 0 }: { wait?: number }) {
  return (
    <g>
      <g fill="var(--fur-dark)">
        <circle className="teddy-blink" style={vars({ wait })} cx="87" cy="99" r="4.4" />
        <circle className="teddy-blink" style={vars({ wait })} cx="113" cy="99" r="4.4" />
      </g>
      <circle cx="88.6" cy="97.4" r="1.4" fill="white" />
      <circle cx="114.6" cy="97.4" r="1.4" fill="white" />
    </g>
  );
}

function ClosedEyes() {
  return (
    <g fill="none" stroke="var(--fur-dark)" strokeWidth="2.6" strokeLinecap="round">
      <path d="M81 99 Q 87 104 93 99" />
      <path d="M107 99 Q 113 104 119 99" />
    </g>
  );
}

/**
 * A teddy bear's head around (100, 104), about 84 wide from ear to ear: ears, muzzle, eyes and rosy cheeks. "waking"
 * draws both pairs of eyes, the closed ones until an ancestor gets .is-open and the open ones after.
 */
function BearHead({ eyes = 'open', wait = 0 }: { eyes?: Eyes; wait?: number }) {
  return (
    <g>
      <circle cx="72" cy="74" r="14" fill="var(--fur)" />
      <circle cx="128" cy="74" r="14" fill="var(--fur)" />
      <circle cx="72" cy="74" r="7" fill="var(--fur-light)" />
      <circle cx="128" cy="74" r="7" fill="var(--fur-light)" />
      <circle cx="100" cy="104" r="34" fill="var(--fur)" />
      <ellipse cx="100" cy="117" rx="15" ry="11" fill="var(--fur-light)" />
      <ellipse cx="100" cy="111.5" rx="5.5" ry="4" fill="var(--fur-dark)" />
      <path d="M100 115 V 119 M94 119 Q 97 123 100 119 Q 103 123 106 119" fill="none" stroke="var(--fur-dark)" strokeWidth="1.8" strokeLinecap="round" />
      {eyes === 'open' && <OpenEyes wait={wait} />}
      {eyes === 'closed' && <ClosedEyes />}
      {eyes === 'waking' && (
        <>
          <g className="teddy-asleep">
            <ClosedEyes />
          </g>
          <g className="teddy-awake">
            <OpenEyes />
          </g>
        </>
      )}
      <circle cx="80" cy="113" r="5.5" fill="var(--cheek)" opacity="0.7" />
      <circle cx="120" cy="113" r="5.5" fill="var(--cheek)" opacity="0.7" />
    </g>
  );
}

/** An arm from (x, y) up to a paw at (px, py), waving from its shoulder. */
function WavingPaw({ x, y, px, py, wait = 0 }: { x: number; y: number; px: number; py: number; wait?: number }) {
  return (
    <g className="teddy-wave" style={vars({ origin: `${x}px ${y}px`, wait, swing: '-18deg' })}>
      <path d={`M${x} ${y} L ${px} ${py}`} stroke="var(--fur)" strokeWidth="11" strokeLinecap="round" />
      <circle cx={px} cy={py} r="7.5" fill="var(--fur)" />
      <circle cx={px} cy={py + 1} r="3.6" fill="var(--fur-light)" />
    </g>
  );
}

/** The puffs of a cloud around (0, 0), about 120 wide, its shade underneath. */
function CloudShape() {
  return (
    <g>
      <g fill="var(--cloud-shade)">
        <circle cx="-34" cy="10" r="24" />
        <circle cx="0" cy="-4" r="32" />
        <circle cx="34" cy="10" r="24" />
        <rect x="-58" y="10" width="116" height="24" rx="12" />
      </g>
      <g fill="var(--cloud)">
        <circle cx="-34" cy="6" r="22" />
        <circle cx="0" cy="-8" r="30" />
        <circle cx="34" cy="6" r="22" />
        <rect x="-56" y="6" width="112" height="22" rx="11" />
      </g>
    </g>
  );
}

const BASKET_HEARTS = [
  { x: 98, s: 5, wait: 0, dx: '-10px' },
  { x: 146, s: 4, wait: -1.3, dx: '8px' },
  { x: 104, s: 3.5, wait: -2.5, dx: '-4px' },
];

/**
 * The hero's hot-air balloon in honey, rose and sky gores, floating and swaying, with the teddy bear waving from its
 * wicker basket while little hearts rise from it and two clouds pass in front.
 */
export function BalloonRide({ className }: { className?: string }) {
  const clipId = useId();

  return (
    <svg viewBox="10 6 220 300" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <path d="M120 22 C 62 22 40 66 44 108 C 48 148 92 172 102 200 H 138 C 148 172 192 148 196 108 C 200 66 178 22 120 22 Z" />
        </clipPath>
      </defs>
      <g className="teddy-float" style={vars({ origin: '120px 160px', every: 6, lift: '-12px' })}>
        <g clipPath={`url(#${clipId})`}>
          <rect x="30" y="10" width="180" height="200" fill="var(--stripe-honey)" />
          <ellipse cx="120" cy="108" rx="58" ry="110" fill="var(--stripe-rose)" />
          <ellipse cx="120" cy="108" rx="34" ry="110" fill="var(--stripe-sky)" />
          <ellipse cx="120" cy="108" rx="12" ry="110" fill="var(--stripe-honey)" />
          <path d="M40 150 Q 120 176 200 150 V 210 H 40 Z" fill="var(--fur-dark)" opacity="0.08" />
        </g>
        <ellipse cx="76" cy="74" rx="9" ry="22" fill="white" opacity="0.4" transform="rotate(24 76 74)" />
        <path d="M102 198 H 138 L 134 212 H 106 Z" fill="var(--basket-dark)" />
        <g stroke="var(--fur-dark)" strokeOpacity="0.45" strokeWidth="1.4">
          <path d="M106 212 L 96 246" />
          <path d="M134 212 L 144 246" />
          <path d="M115 212 L 112 246" />
          <path d="M125 212 L 128 246" />
        </g>

        {BASKET_HEARTS.map(({ x, s, wait, dx }) => (
          <path key={x} className="teddy-rise" style={vars({ wait, dx, every: 3.8, rise: '-46px' })} d={heartPath(x, 240, s)} fill="var(--heart)" />
        ))}
        <g transform="translate(70 172) scale(0.5)">
          <BearHead />
        </g>
        <WavingPaw x={143} y={250} px={156} py={226} />

        <path d="M92 246 H 148 L 142 282 Q 120 288 98 282 Z" fill="var(--basket)" />
        <g stroke="var(--basket-dark)" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round">
          <path d="M96 258 H 144" />
          <path d="M98 270 H 142" />
          {[104, 114, 124, 134].map((x) => (
            <path key={x} d={`M${x} 250 v 4 M${x + 5} 262 v 4 M${x} 274 v 4`} />
          ))}
        </g>
        <rect x="88" y="240" width="64" height="9" rx="4.5" fill="var(--basket-dark)" />
      </g>
      <g transform="translate(46 278) scale(0.42)">
        <CloudShape />
      </g>
      <g transform="translate(196 262) scale(0.32)">
        <CloudShape />
      </g>
    </svg>
  );
}

const DRIFTING = [
  { top: '8%', width: 120, every: 46, wait: -6, opacity: 0.9 },
  { top: '30%', width: 80, every: 38, wait: -24, opacity: 0.7 },
  { top: '58%', width: 140, every: 54, wait: -38, opacity: 0.8 },
  { top: '80%', width: 90, every: 42, wait: -14, opacity: 0.6 },
];

/** Clouds drifting slowly across their (relative, overflow-hidden) parent, behind its content. */
export function DriftingClouds() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {DRIFTING.map(({ top, width, every, wait, opacity }) => (
        <svg key={top} viewBox="-60 -40 120 75" className="teddy-drift absolute left-0" style={{ top, width, opacity, ...vars({ every, wait }) }}>
          <CloudShape />
        </svg>
      ))}
    </div>
  );
}

const CRADLE_STARS = [
  { x: 30, y: 40, r: 7, wait: 0 },
  { x: 210, y: 30, r: 9, wait: -1.1 },
  { x: 196, y: 70, r: 5, wait: -1.9 },
  { x: 46, y: 78, r: 5, wait: -0.6 },
];

const ZZZ = [
  { x: 156, y: 62, size: 16, wait: 0 },
  { x: 166, y: 48, size: 12, wait: -0.9 },
  { x: 174, y: 36, size: 9, wait: -1.8 },
];

/**
 * The intro's cradle: the teddy bear asleep under a starry blanket, "Z"s rising. When an ancestor gets .is-open it
 * opens its eyes, sits up and waves.
 */
export function SleepyCradle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden="true">
      {CRADLE_STARS.map(({ x, y, r, wait }) => (
        <path key={x} className="teddy-twinkle" style={vars({ wait })} d={starPath(x, y, r)} fill="var(--star)" />
      ))}
      <g className="teddy-asleep">
        {ZZZ.map(({ x, y, size, wait }) => (
          <text
            key={x}
            className="teddy-rise"
            style={vars({ wait, every: 2.7, rise: '-16px', dx: '6px' })}
            x={x}
            y={y}
            fontSize={size}
            fontFamily="'Fuzzy Bubbles', ui-rounded, sans-serif"
            fontWeight="700"
            fill="var(--primary)"
          >
            z
          </text>
        ))}
      </g>
      <g className="teddy-wake">
        <g transform="translate(45 18) scale(0.75)">
          <BearHead eyes="waking" />
        </g>
        <g className="teddy-awake">
          <WavingPaw x={152} y={112} px={168} py={82} />
        </g>
      </g>
      <path d="M38 108 Q 120 92 202 108 L 206 122 H 34 Z" fill="var(--stripe-sky)" />
      {[60, 92, 124, 156, 186].map((x, index) => (
        <path key={x} d={starPath(x, 106 - (index % 2) * 3, 3.6)} fill="var(--cloud)" opacity="0.9" />
      ))}
      <path d="M26 116 H 214 Q 210 176 120 178 Q 30 176 26 116 Z" fill="var(--card)" stroke="var(--border)" strokeWidth="2.5" />
      <path d="M40 132 Q 120 142 200 132" fill="none" stroke="var(--stripe-honey)" strokeWidth="5" strokeLinecap="round" />
      <path d={heartPath(120, 156, 9)} fill="var(--stripe-rose)" />
      <path d="M34 184 Q 120 204 206 184" fill="none" stroke="var(--basket-dark)" strokeWidth="6" strokeLinecap="round" />
      <path d="M70 176 L 64 190 M170 176 L 176 190" stroke="var(--basket-dark)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** One paw print, toes pointing up, around (0, 0). */
function PawShape({ fill }: { fill: string }) {
  return (
    <g fill={fill}>
      <ellipse cx="0" cy="6" rx="8" ry="7" />
      <ellipse cx="-9" cy="-5" rx="3.4" ry="4.2" transform="rotate(-20 -9 -5)" />
      <ellipse cx="-3" cy="-10" rx="3.4" ry="4.4" />
      <ellipse cx="4" cy="-10" rx="3.4" ry="4.4" />
      <ellipse cx="10" cy="-5" rx="3.4" ry="4.2" transform="rotate(20 10 -5)" />
    </g>
  );
}

/** A single paw print, e.g. for the section titles. */
export function Paw({ className }: { className?: string }) {
  return (
    <svg viewBox="-14 -16 28 30" className={className} aria-hidden="true">
      <PawShape fill="var(--fur)" />
    </svg>
  );
}

/** A small heart, e.g. for the section titles. */
export function Heart({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d={heartPath(10, 9.5, 7)} fill="var(--heart)" />
    </svg>
  );
}

const STEPS = [0, 1, 2, 3, 4, 5];

/** "Pasito a pasito": paw prints that appear one after another, walking toward a beating heart. */
export function PawTrail({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 64" className={className} aria-hidden="true">
      {STEPS.map((step) => (
        <g key={step} transform={`translate(${22 + step * 46} ${step % 2 === 0 ? 40 : 22}) rotate(90)`}>
          <g className="teddy-step" style={vars({ wait: step * 0.45, every: 4.2 })}>
            <PawShape fill={step % 2 === 0 ? 'var(--fur)' : 'var(--fur-light)'} />
          </g>
        </g>
      ))}
      <path className="teddy-beat" d={heartPath(298, 31, 12)} fill="var(--heart)" />
    </svg>
  );
}

/** The teddy bear sitting and hugging a beating heart, for the thanks of the RSVP. */
export function BearHug({ className }: { className?: string }) {
  return (
    <svg viewBox="20 44 160 160" className={className} aria-hidden="true">
      <path className="teddy-rise" style={vars({ wait: 0, every: 3.2, rise: '-34px', dx: '-8px' })} d={heartPath(54, 120, 5)} fill="var(--heart)" />
      <path className="teddy-rise" style={vars({ wait: -1.6, every: 3.2, rise: '-34px', dx: '8px' })} d={heartPath(148, 112, 4)} fill="var(--heart)" />
      <g className="teddy-float" style={vars({ origin: '100px 190px', every: 4, lift: '-3px' })}>
        <ellipse cx="100" cy="158" rx="44" ry="36" fill="var(--fur)" />
        <ellipse cx="100" cy="164" rx="27" ry="23" fill="var(--fur-light)" />
        <circle cx="70" cy="188" r="13" fill="var(--fur)" />
        <circle cx="130" cy="188" r="13" fill="var(--fur)" />
        <circle cx="70" cy="189" r="6.5" fill="var(--fur-light)" />
        <circle cx="130" cy="189" r="6.5" fill="var(--fur-light)" />
        <g transform="translate(0 -10)">
          <BearHead />
        </g>
        <path className="teddy-beat" d={heartPath(100, 154, 20)} fill="var(--heart)" />
        <ellipse cx="72" cy="152" rx="11" ry="19" fill="var(--fur)" transform="rotate(-38 72 152)" />
        <ellipse cx="128" cy="152" rx="11" ry="19" fill="var(--fur)" transform="rotate(38 128 152)" />
      </g>
    </svg>
  );
}

const DIAPERS = [
  { y: 66, fill: 'var(--secondary)', wait: 0 },
  { y: 44, fill: 'var(--accent)', wait: -0.3 },
  { y: 22, fill: 'var(--card)', wait: -0.6 },
];

/** A stack of three folded diapers that bounce one after another, a heart pinned to the top one. */
export function DiaperStack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      {DIAPERS.map(({ y, fill, wait }) => (
        <g key={y} className="teddy-bounce" style={vars({ wait })}>
          <path d={`M22 ${y} H 98 Q 102 ${y} 101 ${y + 4} L 94 ${y + 20} Q 92 ${y + 24} 88 ${y + 24} H 32 Q 28 ${y + 24} 26 ${y + 20} L 19 ${y + 4} Q 18 ${y} 22 ${y} Z`} fill={fill} stroke="var(--border)" strokeWidth="2" />
          <path d={`M24 ${y + 6} H 96`} stroke="var(--stripe-sky)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 6" />
          <rect x="22" y={y + 8} width="10" height="7" rx="2" fill="var(--stripe-honey)" />
          <rect x="88" y={y + 8} width="10" height="7" rx="2" fill="var(--stripe-honey)" />
        </g>
      ))}
      <path className="teddy-beat" d={heartPath(60, 34, 6)} fill="var(--heart)" />
    </svg>
  );
}

const NIGHT_STARS = [
  { x: 24, y: 30, r: 6, wait: 0 },
  { x: 62, y: 14, r: 4, wait: -0.8 },
  { x: 104, y: 36, r: 5, wait: -1.5 },
  { x: 150, y: 12, r: 4, wait: -0.4 },
  { x: 236, y: 92, r: 5, wait: -1.9 },
  { x: 18, y: 86, r: 4, wait: -1.2 },
];

const FOOTER_ZZZ = [
  { x: 70, y: 112, size: 16, wait: 0 },
  { x: 58, y: 98, size: 12, wait: -1 },
  { x: 48, y: 86, size: 9, wait: -2 },
];

/** The footer: the teddy bear in a nightcap, asleep on a cloud under the moon, while the stars twinkle. */
export function SleepyCloud({ className }: { className?: string }) {
  const maskId = useId();

  return (
    <svg viewBox="0 0 260 190" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="260" height="190" fill="white" />
          <circle cx="226" cy="30" r="26" fill="black" />
        </mask>
      </defs>
      <circle cx="210" cy="44" r="28" fill="var(--star)" mask={`url(#${maskId})`} />
      {NIGHT_STARS.map(({ x, y, r, wait }) => (
        <path key={`${x}-${y}`} className="teddy-twinkle" style={vars({ wait })} d={starPath(x, y, r)} fill="var(--star)" />
      ))}
      <g transform="translate(130 160) scale(1.6 1.05)">
        <CloudShape />
      </g>
      {FOOTER_ZZZ.map(({ x, y, size, wait }) => (
        <text
          key={x}
          className="teddy-rise"
          style={vars({ wait, every: 2.9, rise: '-18px', dx: '-6px' })}
          x={x}
          y={y}
          fontSize={size}
          fontFamily="'Fuzzy Bubbles', ui-rounded, sans-serif"
          fontWeight="700"
          fill="var(--primary)"
        >
          z
        </text>
      ))}
      <g className="teddy-breathe" style={vars({ origin: '120px 168px' })}>
        <g transform="translate(22 32) scale(0.98)">
          <BearHead eyes="closed" />
        </g>
        <path d="M90 110 Q 112 70 152 82 Q 170 88 176 108 Q 158 94 146 110 Q 118 98 90 110 Z" fill="var(--stripe-sky)" />
        <path d="M88 112 Q 118 98 148 112" fill="none" stroke="var(--cloud)" strokeWidth="9" strokeLinecap="round" />
        <circle cx="176" cy="110" r="7" fill="var(--cloud)" />
      </g>
      <g transform="translate(124 182) scale(0.9 0.6)">
        <CloudShape />
      </g>
    </svg>
  );
}
