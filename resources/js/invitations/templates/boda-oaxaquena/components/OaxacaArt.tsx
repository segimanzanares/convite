/*
 * Animated illustrations of the boda-oaxaquena template, drawn in its tokens (--rosa, --marigold, --naranja,
 * --turquesa, --verde, --morado, --cloth, --cloth-shade, --rib, --pole, --skin, --skin-shade, --hair, --suit, --brass,
 * --brass-shade, --cantera, --cantera-shade, --agave, --agave-dark, --mezcal, --glass, --sal, --star): papel picado that
 * flutters on its string, the marmota (a cloth sphere on a pole, like Convite's logo) twirling as its ribs turn and its
 * ribbons wave, the monos de calenda of the bride and the groom dancing with their arms swinging, a china oaxaqueña
 * with a basket of flowers on her head whose skirt swirls, cohetes that rise and burst, a trumpet of the brass band
 * playing notes, two copitas of mezcal that clink by an agave, the stepped fret of Mitla and a street of colored
 * façades over the green cantera. The motion lives in this template's theme.css.
 */
import { useId, type CSSProperties } from 'react';
import { cn } from '../../../components/ui/styles';
import { FIESTA, FLAG } from './fiesta';

function vars(values: Record<string, string | number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, typeof value === 'number' ? `${value}s` : value])) as CSSProperties;
}

/**
 * A string of papel picado across its 800 × 80 box, sagging in the middle, each flag fluttering at its own pace.
 * `offset` shifts the colors, so two strings in a row don't match.
 */
export function PapelPicado({ className, offset = 0, count = 15 }: { className?: string; offset?: number; count?: number }) {
  const step = 800 / count;
  const sag = (x: number) => 4 + 18 * 4 * (x / 800) * (1 - x / 800);

  return (
    <svg viewBox="0 0 800 80" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden="true">
      <path d={`M0 4 Q 400 ${4 + 36} 800 4`} fill="none" stroke="var(--pole)" strokeOpacity="0.4" strokeWidth="1.2" />
      {Array.from({ length: count }, (_, index) => {
        const x = step * index + step / 2;
        return (
          <g key={index} transform={`translate(${x - 22 * 0.62} ${sag(x) - 1}) scale(0.62)`}>
            <path
              className="oax-flutter"
              style={vars({ wait: -((index * 0.37) % 3), every: 2.6 + (index % 3) * 0.4 })}
              d={FLAG}
              fillRule="evenodd"
              fill={FIESTA[(index + offset) % FIESTA.length]}
            />
          </g>
        );
      })}
    </svg>
  );
}

const MARMOTA_FLAGS = [
  { x: 52, y: 52, color: 'var(--naranja)' },
  { x: 82, y: 62, color: 'var(--rosa)' },
  { x: 116, y: 62, color: 'var(--marigold)' },
  { x: 148, y: 52, color: 'var(--turquesa)' },
];

/**
 * The marmota, 200 × 320: a cloth sphere on a carrizo frame whose ribs turn as it spins, crossed by a banner with
 * `label` and strung with little flags, a flower crown on top and two ribbons waving under it, on a pole. It twirls
 * as if carried through the street.
 */
export function Marmota({ className, label = '¡Vivan los novios!', wait = 0 }: { className?: string; label?: string; wait?: number }) {
  const shadeId = useId();
  const bannerId = useId();

  return (
    <svg viewBox="0 0 200 320" className={cn('overflow-visible', className)} role="img" aria-label={`Marmota: ${label}`}>
      <defs>
        <radialGradient id={shadeId} cx="0.38" cy="0.35" r="0.75">
          <stop offset="0.5" stopColor="var(--cloth)" />
          <stop offset="1" stopColor="var(--cloth-shade)" />
        </radialGradient>
        <path id={bannerId} d="M20 116 Q 100 154 180 116" />
      </defs>
      <g className="oax-twirl" style={vars({ wait, origin: '100px 320px' })}>
        <rect x="95" y="176" width="10" height="144" rx="3" fill="var(--pole)" />
        <path className="oax-ribbon" style={vars({ wait: wait })} d="M93 180 C 80 200, 100 218, 84 240 S 92 268, 80 286" fill="none" stroke="var(--naranja)" strokeWidth="4" strokeLinecap="round" />
        <path className="oax-ribbon" style={vars({ wait: wait - 0.5 })} d="M107 180 C 122 202, 100 220, 116 244 S 106 270, 118 292" fill="none" stroke="var(--rosa)" strokeWidth="4" strokeLinecap="round" />
        <path d="M86 172 L 114 172 L 104 186 L 96 186 Z" fill="var(--pole)" />

        <circle cx="100" cy="100" r="78" fill={`url(#${shadeId})`} />
        {[0, -0.6, -1.2, -1.8].map((delay) => (
          <ellipse key={delay} className="oax-rib" style={vars({ wait: delay + wait })} cx="100" cy="100" rx="78" ry="78" fill="none" stroke="var(--rib)" strokeWidth="3" />
        ))}
        <circle cx="100" cy="100" r="78" fill="none" stroke="var(--rib)" strokeWidth="4" />

        <path d="M42 48 Q 100 80 158 48" fill="none" stroke="var(--pole)" strokeOpacity="0.3" strokeWidth="1" />
        {MARMOTA_FLAGS.map(({ x, y, color }) => (
          <path key={x} d={`M${x - 8} ${y} L ${x + 8} ${y} L ${x} ${y + 16} Z`} fill={color} />
        ))}
        <path d="M60 150 l 12 -4 l -4 16 Z" fill="var(--turquesa)" />
        <path d="M124 148 l 14 4 l -10 12 Z" fill="var(--marigold)" />

        <use href={`#${bannerId}`} fill="none" stroke="var(--naranja)" strokeWidth="30" />
        <text className="font-sansita" fontSize="16" fontWeight="700" fill="white" letterSpacing="0.5" dominantBaseline="middle">
          <textPath href={`#${bannerId}`} startOffset="50%" textAnchor="middle">
            {label}
          </textPath>
        </text>

        {[
          { x: 100, y: 18, r: 9, color: 'var(--rosa)' },
          { x: 86, y: 24, r: 7, color: 'var(--marigold)' },
          { x: 114, y: 24, r: 7, color: 'var(--morado)' },
        ].map(({ x, y, r, color }) => (
          <g key={x}>
            <circle cx={x} cy={y} r={r} fill={color} />
            <circle cx={x} cy={y} r={r * 0.35} fill="var(--marigold)" opacity="0.9" />
          </g>
        ))}
        <path d="M78 26 q -10 -2 -14 6 q 8 2 14 -6 Z M122 26 q 10 -2 14 6 q -8 2 -14 -6 Z" fill="var(--verde)" />
      </g>
    </svg>
  );
}

/** A dangling arm with its hand, from the shoulder at its top right corner; it swings out as the mono spins. */
function MonoArm({ sleeve, wait }: { sleeve: string; wait: number }) {
  return (
    <g className="oax-arm" style={vars({ wait, origin: '100% 0' })}>
      <path d="M36 116 C 30 140, 24 170, 20 196" fill="none" stroke={sleeve} strokeWidth="9" strokeLinecap="round" />
      <circle cx="20" cy="200" r="6" fill="var(--skin)" />
    </g>
  );
}

/**
 * A mono de calenda, 120 × 300: a giant papier-mâché figure of the bride (white dress, veil and a crown of flowers) or
 * the groom (dark suit, bow tie, a flower on the lapel and a mustache), with a big round head and arms that swing as
 * it dances.
 */
export function Mono({ className, variant, wait = 0 }: { className?: string; variant: 'bride' | 'groom'; wait?: number }) {
  const bride = variant === 'bride';
  const cloth = bride ? 'var(--cloth)' : 'var(--suit)';

  return (
    <svg viewBox="0 0 120 300" className={cn('overflow-visible', className)} role="img" aria-label={bride ? 'Mono de calenda de la novia' : 'Mono de calenda del novio'}>
      <g className="oax-dance" style={vars({ wait, every: 1.7 })}>
        {bride && <path d="M28 52 C 10 120, 6 200, 14 280 L 106 280 C 114 200, 110 120, 92 52 Z" fill="var(--cloth)" opacity="0.55" />}
        <path d="M34 108 L 86 108 L 112 298 L 8 298 Z" fill={cloth} stroke={bride ? 'var(--cloth-shade)' : 'none'} strokeWidth="2" strokeLinejoin="round" />
        {bride ? (
          <>
            {Array.from({ length: 13 }, (_, index) => (
              <circle key={index} cx={12 + index * 8} cy="296" r="4.5" fill="var(--cloth)" stroke="var(--cloth-shade)" strokeWidth="1.5" />
            ))}
            {[
              [40, 170, 'var(--rosa)'],
              [74, 196, 'var(--marigold)'],
              [52, 232, 'var(--morado)'],
              [86, 254, 'var(--rosa)'],
              [30, 262, 'var(--turquesa)'],
            ].map(([x, y, color]) => (
              <g key={`${x}-${y}`}>
                {[0, 72, 144, 216, 288].map((angle) => (
                  <circle key={angle} cx={Number(x) + Math.cos((angle * Math.PI) / 180) * 4} cy={Number(y) + Math.sin((angle * Math.PI) / 180) * 4} r="3" fill={String(color)} />
                ))}
                <circle cx={Number(x)} cy={Number(y)} r="2" fill="var(--marigold)" />
              </g>
            ))}
            <path d="M34 124 H 86 L 84 134 H 36 Z" fill="var(--rosa)" />
          </>
        ) : (
          <>
            <path d="M48 108 L 60 156 L 72 108 Z" fill="var(--cloth)" />
            <path d="M52 112 L 60 118 L 52 124 Z M68 112 L 60 118 L 68 124 Z" fill="var(--rosa)" />
            {[170, 196, 222].map((y) => (
              <circle key={y} cx="60" cy={y} r="2.5" fill="var(--cloth-shade)" />
            ))}
            <circle cx="80" cy="132" r="5" fill="var(--rosa)" />
            <circle cx="80" cy="132" r="2" fill="var(--marigold)" />
          </>
        )}
        <MonoArm sleeve={cloth} wait={wait} />
        <g transform="translate(120 0) scale(-1 1)">
          <MonoArm sleeve={cloth} wait={wait - 0.4} />
        </g>

        <rect x="52" y="94" width="16" height="16" fill="var(--skin-shade)" />
        <circle cx="60" cy="60" r="40" fill="var(--skin)" />
        {bride ? (
          <>
            <path d="M20 62 C 18 24, 42 14, 60 16 C 80 14, 102 24, 100 62 C 94 42, 80 34, 60 34 C 40 34, 26 42, 20 62 Z" fill="var(--hair)" />
            {[
              [30, 30, 'var(--rosa)'],
              [44, 20, 'var(--marigold)'],
              [60, 16, 'var(--morado)'],
              [76, 20, 'var(--rosa)'],
              [90, 30, 'var(--marigold)'],
            ].map(([x, y, color]) => (
              <circle key={`${x}`} cx={Number(x)} cy={Number(y)} r="7" fill={String(color)} />
            ))}
          </>
        ) : (
          <>
            <path d="M20 58 C 18 22, 44 14, 62 16 C 86 16, 104 30, 100 58 C 96 40, 70 30, 58 36 C 44 30, 26 40, 20 58 Z" fill="var(--hair)" />
            <path d="M44 78 C 50 72, 58 74, 60 77 C 62 74, 70 72, 76 78 C 70 80, 64 80, 60 78 C 56 80, 50 80, 44 78 Z" fill="var(--hair)" />
          </>
        )}
        <ellipse cx="45" cy="60" rx="3.5" ry="4.5" fill="var(--hair)" />
        <ellipse cx="75" cy="60" rx="3.5" ry="4.5" fill="var(--hair)" />
        <circle cx="36" cy="72" r="6" fill="var(--rosa)" opacity="0.45" />
        <circle cx="84" cy="72" r="6" fill="var(--rosa)" opacity="0.45" />
        <path d={bride ? 'M50 80 Q 60 90 70 80' : 'M52 86 Q 60 92 68 86'} fill="none" stroke="var(--rosa)" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const BASKET_FLOWERS = [
  { x: 48, y: 44, r: 9, color: 'var(--rosa)' },
  { x: 64, y: 36, r: 10, color: 'var(--marigold)' },
  { x: 82, y: 38, r: 9, color: 'var(--morado)' },
  { x: 96, y: 46, r: 8, color: 'var(--naranja)' },
  { x: 72, y: 24, r: 8, color: 'var(--rosa)' },
  { x: 56, y: 26, r: 6, color: 'var(--turquesa)' },
  { x: 88, y: 26, r: 6, color: 'var(--marigold)' },
];

/**
 * A china oaxaqueña, 140 × 320: an embroidered huipil, braids tied with ribbons and a wide skirt with bands and a
 * ruffle that swirls as she dances, one hand raised to the basket of flowers (and two little flags) on her head, the
 * other holding out her skirt.
 */
export function China({ className, wait = 0, skirt = 'var(--rosa)' }: { className?: string; wait?: number; skirt?: string }) {
  return (
    <svg viewBox="0 0 140 320" className={cn('overflow-visible', className)} role="img" aria-label="China oaxaqueña con su canasta de flores">
      <g className="oax-dance" style={vars({ wait, every: 1.6 })}>
        <g className="oax-skirt" style={vars({ wait })}>
          <path d="M46 152 H 94 C 116 196, 128 248, 134 300 H 6 C 12 248, 24 196, 46 152 Z" fill={skirt} />
          <path d="M22 236 C 54 244, 86 244, 120 236 L 122 246 C 88 254, 52 254, 20 246 Z" fill="var(--marigold)" />
          <path d="M16 262 C 52 270, 90 270, 126 262 L 127 270 C 90 278, 50 278, 14 270 Z" fill="var(--verde)" />
          {Array.from({ length: 11 }, (_, index) => (
            <circle key={index} cx={10 + index * 12} cy="302" r="7" fill="var(--cloth)" />
          ))}
        </g>
        <path d="M60 300 v 14 h -10 M80 300 v 14 h 10" fill="none" stroke="var(--hair)" strokeWidth="4" strokeLinecap="round" />

        <path d="M90 122 C 104 136, 112 150, 116 176" fill="none" stroke="var(--skin)" strokeWidth="7" strokeLinecap="round" />
        <path d="M50 120 C 44 104, 44 88, 48 74" fill="none" stroke="var(--skin)" strokeWidth="7" strokeLinecap="round" />
        <path d="M48 114 H 92 L 96 156 H 44 Z" fill="var(--cloth)" />
        <path d="M58 114 H 82 V 128 H 58 Z" fill="none" stroke="var(--morado)" strokeWidth="3" />
        {[
          [52, 140, 'var(--rosa)'],
          [70, 146, 'var(--verde)'],
          [88, 140, 'var(--rosa)'],
          [62, 134, 'var(--marigold)'],
          [80, 134, 'var(--marigold)'],
        ].map(([x, y, color]) => (
          <circle key={`${x}-${y}`} cx={Number(x)} cy={Number(y)} r="3.5" fill={String(color)} />
        ))}
        <path d="M44 154 H 96" stroke="var(--rosa)" strokeWidth="4" />

        <circle cx="70" cy="96" r="15" fill="var(--skin)" />
        <path d="M55 96 C 54 80, 64 76, 70 76 C 78 76, 86 80, 85 96 C 82 88, 76 86, 70 86 C 64 86, 58 88, 55 96 Z" fill="var(--hair)" />
        <path d="M56 98 C 52 108, 54 116, 52 124 M84 98 C 88 108, 86 116, 88 124" fill="none" stroke="var(--hair)" strokeWidth="5" strokeLinecap="round" />
        <path d="M50 124 l 4 6 M86 124 l 4 6" stroke="var(--rosa)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="64" cy="98" r="1.6" fill="var(--hair)" />
        <circle cx="76" cy="98" r="1.6" fill="var(--hair)" />
        <path d="M66 104 Q 70 107 74 104" fill="none" stroke="var(--rosa)" strokeWidth="1.6" strokeLinecap="round" />

        <path d="M58 52 V 16 M86 54 V 20" stroke="var(--pole)" strokeWidth="1.5" />
        <path d="M58 16 h 12 l -4 5 l 4 5 h -12 Z" fill="var(--turquesa)" />
        <path d="M86 20 h 12 l -4 5 l 4 5 h -12 Z" fill="var(--rosa)" />
        {BASKET_FLOWERS.map(({ x, y, r, color }) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={r} fill={color} />
            <circle cx={x} cy={y} r={r * 0.35} fill="var(--marigold)" opacity="0.9" />
          </g>
        ))}
        <path d="M38 46 q -8 -10 -2 -18 q 6 8 2 18 Z M102 48 q 10 -8 6 -18 q -8 6 -6 18 Z" fill="var(--verde)" />
        <path d="M36 50 H 104 L 96 76 H 44 Z" fill="var(--brass-shade)" />
        <path d="M40 58 H 100 M42 66 H 98 M48 52 L 52 76 M60 52 L 62 76 M72 52 V 76 M84 52 L 82 76 M96 52 L 92 76" stroke="var(--naranja)" strokeOpacity="0.55" strokeWidth="1.5" />
        <path d="M36 50 H 104" stroke="var(--naranja)" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

interface Burst {
  /** Center, in percent of the parent. */
  x: number;
  y: number;
  size: number;
  color: string;
  wait: number;
  every?: number;
}

const BURSTS: Burst[] = [
  { x: 16, y: 22, size: 90, color: 'var(--marigold)', wait: 0 },
  { x: 82, y: 16, size: 110, color: 'var(--rosa)', wait: -1.4 },
  { x: 52, y: 10, size: 70, color: 'var(--turquesa)', wait: -2.6 },
  { x: 66, y: 40, size: 60, color: 'var(--marigold)', wait: -3.3 },
  { x: 32, y: 44, size: 64, color: 'var(--morado)', wait: -0.7 },
];

/** One burst: a ring of rays with sparks at their tips and a second, shorter ring between them. */
function BurstArt({ color }: { color: string }) {
  return (
    <>
      {Array.from({ length: 16 }, (_, index) => {
        const angle = (index * Math.PI) / 8;
        const long = index % 2 === 0;
        const r = long ? 44 : 30;
        return (
          <g key={index}>
            <path d={`M${Math.cos(angle) * 10} ${Math.sin(angle) * 10} L ${Math.cos(angle) * r} ${Math.sin(angle) * r}`} stroke={color} strokeWidth={long ? 2.4 : 1.6} strokeLinecap="round" />
            <circle cx={Math.cos(angle) * (r + 4)} cy={Math.sin(angle) * (r + 4)} r={long ? 2.6 : 1.8} fill={color} />
          </g>
        );
      })}
      <circle r="4" fill="var(--star)" />
    </>
  );
}

/**
 * Cohetes over their (relative, clipped) parent: each one rises as a streak of sparks and bursts where it peaks, over
 * and over, each at its own time.
 */
export function Fireworks({ bursts = BURSTS, className }: { bursts?: Burst[]; className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0', className)} aria-hidden="true">
      {bursts.map(({ x, y, size, color, wait, every = 4.6 }) => (
        <div key={`${x}-${y}`} className="absolute" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, translate: '-50% -50%' }}>
          <span
            className="oax-rocket absolute left-1/2 h-6 w-[3px] -translate-x-1/2 rounded-full"
            style={{ top: 'calc(50% + 150px)', background: `linear-gradient(${color}, transparent)`, ...vars({ wait, every }) }}
          />
          <svg viewBox="-50 -50 100 100" className="size-full overflow-visible">
            <g className="oax-burst" style={vars({ wait: wait - every * 0.27, every })}>
              <BurstArt color={color} />
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
}

/** A static burst, e.g. for the section titles. */
export function Cohete({ className }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      <BurstArt color="currentColor" />
    </svg>
  );
}

const NOTES = [
  { x: 176, y: 34, glyph: '♪', wait: 0 },
  { x: 186, y: 54, glyph: '♫', wait: -1.2 },
  { x: 170, y: 46, glyph: '♪', wait: -2.4 },
];

/** A trumpet of the brass band, 220 × 120, with notes floating up out of its bell. */
export function Trumpet({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 120" className={cn('overflow-visible', className)} aria-hidden="true">
      <g className="oax-sway">
        <path d="M14 66 h 12 v 8 h -12 Z" fill="var(--brass-shade)" />
        <path d="M26 64 H 130 V 76 H 26 Z" fill="var(--brass)" />
        <path d="M54 76 C 54 96, 120 96, 120 76" fill="none" stroke="var(--brass)" strokeWidth="9" />
        <path d="M130 70 L 186 40 C 194 52, 194 88, 186 100 Z" fill="var(--brass)" />
        <ellipse cx="186" cy="70" rx="7" ry="30" fill="var(--brass-shade)" />
        {[70, 86, 102].map((x) => (
          <g key={x}>
            <rect x={x - 5} y="42" width="10" height="24" rx="2" fill="var(--brass-shade)" />
            <rect x={x - 7} y="38" width="14" height="6" rx="3" fill="var(--brass)" />
          </g>
        ))}
        <path d="M38 66 h 92" stroke="white" strokeOpacity="0.5" strokeWidth="2" />
        <path d="M150 62 L 182 46" stroke="white" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
        <path d="M130 76 C 140 100, 150 104, 160 96" fill="none" stroke="var(--rosa)" strokeWidth="3" strokeLinecap="round" />
      </g>
      {NOTES.map(({ x, y, glyph, wait }) => (
        <text key={`${x}-${y}`} x={x} y={y} className="oax-note" style={vars({ wait })} fontSize="26" fill="var(--rosa)">
          {glyph}
        </text>
      ))}
    </svg>
  );
}

const AGAVE_LEAVES = [-78, -58, -38, -18, 0, 18, 38, 58, 78];

/** An agave, 160 × 110: a rosette of pointed leaves, the outer ones darker. */
export function Agave({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 110" className={cn('overflow-visible', className)} aria-hidden="true">
      {AGAVE_LEAVES.map((angle) => (
        <path
          key={angle}
          d="M-9 0 C -8 -40, -3 -70, 0 -92 C 3 -70, 8 -40, 9 0 Z"
          fill={Math.abs(angle) > 40 ? 'var(--agave-dark)' : 'var(--agave)'}
          transform={`translate(80 108) rotate(${angle}) scale(${1 - Math.abs(angle) / 300})`}
        />
      ))}
    </svg>
  );
}

/** A copita de veladora: a small glass with a cross embossed and mezcal up to its rim, 40 × 50 from its base. */
function Copita() {
  return (
    <g>
      <path d="M0 0 L -16 0 L -19 -46 L 19 -46 L 16 0 Z" fill="var(--glass)" fillOpacity="0.7" stroke="var(--cloth-shade)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M-15 -4 L -17.5 -38 L 17.5 -38 L 15 -4 Z" fill="var(--mezcal)" />
      <path d="M0 -32 V -12 M-7 -24 H 7" stroke="var(--cloth)" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <path d="M-13 -42 V -8" stroke="white" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

/**
 * Mezcal, 260 × 150: two copitas that lean in and clink in front of an agave, a slice of orange and a little clay
 * plate of sal de gusano beside them.
 */
export function MezcalToast({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 150" className={cn('overflow-visible', className)} role="img" aria-label="Dos copitas de mezcal brindando junto a un agave">
      <g transform="translate(74 34) scale(0.7)">
        <Agave />
      </g>
      <ellipse cx="130" cy="142" rx="110" ry="6" fill="var(--pole)" opacity="0.12" />
      <g transform="translate(104 140) scale(1.4)">
        <g className="oax-clink">
          <Copita />
        </g>
      </g>
      <g transform="translate(160 140) scale(1.4)">
        <g className="oax-clink-back">
          <Copita />
        </g>
      </g>
      <g transform="translate(222 140)">
        <path d="M-26 0 a 26 26 0 0 1 52 0 Z" fill="var(--naranja)" />
        <path d="M-21 0 a 21 21 0 0 1 42 0 Z" fill="var(--marigold)" />
        {[30, 60, 90, 120, 150].map((angle) => (
          <path key={angle} d={`M0 0 L ${Math.cos((angle * Math.PI) / 180) * -19} ${-Math.sin((angle * Math.PI) / 180) * 19}`} stroke="var(--naranja)" strokeWidth="1.5" />
        ))}
      </g>
      <g transform="translate(38 140)">
        <path d="M-24 -8 H 24 L 18 0 H -18 Z" fill="var(--naranja)" />
        <path d="M-16 -8 C -12 -18, 12 -18, 16 -8 Z" fill="var(--sal)" />
      </g>
    </svg>
  );
}

/**
 * The stepped fret of Mitla as a band of `currentColor` that repeats across its box (best at a height of 16 to 24 px).
 */
export function Greca({ className }: { className?: string }) {
  const patternId = useId();

  return (
    <svg className={cn('block h-5 w-full', className)} aria-hidden="true">
      <defs>
        <pattern id={patternId} width="40" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 17 H 8 V 11 H 14 V 5 H 26 V 13 H 20 V 9 M26 5 V 3 H 34 V 11 H 40" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

const HOUSES = [
  { x: 0, w: 120, h: 120, color: 'var(--marigold)' },
  { x: 120, w: 96, h: 104, color: 'var(--turquesa)' },
  { x: 216, w: 130, h: 126, color: 'var(--rosa)' },
  { x: 454, w: 110, h: 112, color: 'var(--verde)' },
  { x: 564, w: 120, h: 128, color: 'var(--naranja)' },
  { x: 684, w: 116, h: 106, color: 'var(--morado)' },
];

/**
 * A street of Oaxaca, 800 × 220 anchored to the bottom: colored façades (in light tints of the fiesta colors) with
 * arched wooden doors and barred windows, the twin bell towers of a church of green cantera in the middle and the
 * cantera sidewalk in front.
 */
export function Calle({ className }: { className?: string }) {
  const tint = (color: string, amount = 38) => ({ fill: `color-mix(in oklch, ${color} ${amount}%, var(--background))` });

  return (
    <svg viewBox="0 0 800 220" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <g style={tint('var(--cantera)', 70)}>
        <rect x="346" y="76" width="108" height="124" />
        <rect x="340" y="40" width="28" height="160" />
        <rect x="432" y="40" width="28" height="160" />
        <path d="M340 40 L 354 18 L 368 40 Z M432 40 L 446 18 L 460 40 Z" />
        <path d="M372 76 Q 400 50 428 76 Z" />
      </g>
      <g style={tint('var(--cantera-shade)', 85)}>
        <path d="M384 200 V 140 Q 400 120 416 140 V 200 Z" />
        <path d="M348 52 h 12 v 18 h -12 Z M440 52 h 12 v 18 h -12 Z" />
        <circle cx="400" cy="96" r="9" />
      </g>
      <path d="M354 2 V 18 M446 2 V 18 M350 8 H 358 M442 8 H 450" stroke="var(--cantera-shade)" strokeWidth="2" />

      {HOUSES.map(({ x, w, h, color }) => {
        const top = 200 - h;
        const doorX = x + w / 2 - 15;
        return (
          <g key={x}>
            <rect x={x} y={top} width={w} height={h} style={tint(color)} />
            <rect x={x} y={top} width={w} height="8" style={tint(color, 70)} />
            <path d={`M${doorX} 200 V ${170} Q ${doorX + 15} ${152} ${doorX + 30} 170 V 200 Z`} fill="var(--pole)" opacity="0.75" />
            {[x + 14, x + w - 34].map((wx) => (
              <g key={wx}>
                <rect x={wx} y={top + 24} width="20" height="28" style={tint(color, 75)} />
                <path d={`M${wx + 5} ${top + 24} v 28 M${wx + 10} ${top + 24} v 28 M${wx + 15} ${top + 24} v 28`} stroke="var(--pole)" strokeOpacity="0.5" strokeWidth="1.4" />
                <rect x={wx - 2} y={top + 52} width="24" height="5" fill="var(--pole)" opacity="0.4" />
                <circle cx={wx + 4} cy={top + 50} r="3" fill="var(--rosa)" />
                <circle cx={wx + 12} cy={top + 49} r="3" fill="var(--marigold)" />
              </g>
            ))}
          </g>
        );
      })}

      <rect y="200" width="800" height="20" style={tint('var(--cantera)', 80)} />
      <path d="M0 200 H 800" stroke="var(--cantera-shade)" strokeWidth="2" />
      {Array.from({ length: 20 }, (_, index) => (
        <path key={index} d={`M${index * 40 + 20} 200 V 220`} stroke="var(--cantera-shade)" strokeOpacity="0.5" strokeWidth="1.2" />
      ))}
    </svg>
  );
}

const STARS = [
  { x: 8, y: 12, s: 1, wait: 0 },
  { x: 22, y: 30, s: 0.6, wait: -1.1 },
  { x: 38, y: 8, s: 0.8, wait: -2.3 },
  { x: 60, y: 26, s: 0.5, wait: -0.7 },
  { x: 74, y: 6, s: 0.9, wait: -1.8 },
  { x: 92, y: 30, s: 0.7, wait: -2.9 },
];

/** Stars twinkling over their (relative) parent. */
export function Stars() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {STARS.map(({ x, y, s, wait }) => (
        <svg key={`${x}-${y}`} viewBox="-10 -10 20 20" className="oax-twinkle absolute" style={{ left: `${x}%`, top: `${y}%`, width: 14 * s, height: 14 * s, ...vars({ wait }) }}>
          <path d="M0 -9 L 2 -2 L 9 0 L 2 2 L 0 9 L -2 2 L -9 0 L -2 -2 Z" fill="var(--star)" />
        </svg>
      ))}
    </div>
  );
}
