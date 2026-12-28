/*
 * Animated illustrations of the boda-pop template: square tiles in the poster's inks (--primary, --orange, --yellow,
 * --lime, --violet and white), each with one figure that moves its own way (a flower spins, an eye looks around, two
 * circles meet, a disco ball flashes...), the walls they make up, and the flower shape that frames the photos and the
 * countdown. The motion lives in this template's theme.css.
 */
import { useId, type CSSProperties, type ReactNode } from 'react';
import { cn } from '../../../components/ui/styles';
import { tileAt, type FigureName, type TileSpec } from './tiles';

function vars(values: Record<string, string>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, value])) as CSSProperties;
}

const HEART = 'M50 82 C 18 60 12 44 14 33 C 17 17 40 14 50 32 C 60 14 83 17 86 33 C 88 44 82 60 50 82 Z';

/** The circles of a flower of `petals` petals centered on 50 50. */
function Petals({ petals = 8, distance = 26, radius = 13, fill }: { petals?: number; distance?: number; radius?: number; fill?: string }) {
  return (
    <>
      <circle cx="50" cy="50" r={distance} fill={fill} />
      {Array.from({ length: petals }, (_, index) => {
        const angle = (index * 2 * Math.PI) / petals;
        return <circle key={index} cx={50 + Math.cos(angle) * distance} cy={50 + Math.sin(angle) * distance} r={radius} fill={fill} />;
      })}
    </>
  );
}

/** A star of `points` points centered on 50 50. */
function burstPath(points: number, outer: number, inner: number): string {
  const corners = Array.from({ length: points * 2 }, (_, index) => {
    const radius = index % 2 ? inner : outer;
    const angle = (index * Math.PI) / points;
    return `${(50 + Math.cos(angle) * radius).toFixed(1)} ${(50 + Math.sin(angle) * radius).toFixed(1)}`;
  });
  return `M${corners.join(' L ')} Z`;
}

const BURST = burstPath(12, 44, 27);

type Figure = (colors: { a: string; b: string; wait: string }) => ReactNode;

const FIGURES: Record<FigureName, Figure> = {
  flower: ({ a, b }) => (
    <>
      <g className="pop-spin">
        <Petals fill={a} />
      </g>
      <circle cx="50" cy="50" r="13" fill={b} />
    </>
  ),
  quarters: ({ a, b, wait }) =>
    [
      [0, 0, a],
      [50, 0, b],
      [0, 50, b],
      [50, 50, a],
    ].map(([x, y, fill], index) => (
      <g key={index} transform={`translate(${x} ${y})`}>
        <g className="pop-quarter" style={vars({ wait, every: index % 3 ? '8s' : '10s' })}>
          <path d="M0 0 H50 A50 50 0 0 1 0 50 Z" fill={String(fill)} />
        </g>
      </g>
    )),
  eye: ({ a, b, wait }) => (
    <g className="pop-blink" style={vars({ wait })}>
      <path d="M6 50 C 26 16 74 16 94 50 C 74 84 26 84 6 50 Z" fill="white" />
      <g className="pop-look" style={vars({ wait })}>
        <circle cx="50" cy="50" r="19" fill={a} />
        <circle cx="50" cy="50" r="9" fill={b} />
        <circle cx="56" cy="43" r="4" fill="white" />
      </g>
    </g>
  ),
  heart: ({ a, wait }) => <path d={HEART} fill={a} className="pop-beat" style={vars({ wait })} />,
  // One and one: where the two circles meet, a new color
  union: ({ a, b }) => (
    <g style={{ isolation: 'isolate' }}>
      <circle cx="30" cy="50" r="24" fill={a} className="pop-meet" style={vars({ to: '8px' })} />
      <circle cx="70" cy="50" r="24" fill={b} className="pop-meet mix-blend-multiply" style={vars({ to: '-8px' })} />
    </g>
  ),
  checker: ({ a }) => (
    <g className="pop-slide">
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 4 }, (_, column) => (
          <rect key={`${row}-${column}`} x={column * 50 - 100 + (row % 2) * 25} y={row * 25} width="25" height="25" fill={a} />
        )),
      )}
    </g>
  ),
  burst: ({ a, b }) => (
    <>
      <path d={BURST} fill={a} className="pop-spin" style={vars({ every: '18s' })} />
      <circle cx="50" cy="50" r="11" fill={b} />
    </>
  ),
  disco: ({ a, b }) => (
    <>
      <path d="M50 0 V18" stroke={b} strokeWidth="3" />
      <circle cx="50" cy="54" r="36" fill={a} />
      {[-24, -12, 0, 12, 24].flatMap((y, row) =>
        [-24, -12, 0, 12, 24]
          .filter((x) => Math.hypot(x, y) < 31)
          .map((x, column) => (
            <rect key={`${x}-${y}`} x={45.5 + x} y={49.5 + y} width="9" height="9" rx="1.5" fill={b} className="pop-flash" style={vars({ wait: `${-((row * 7 + column * 3) % 9) * 0.2}s` })} />
          )),
      )}
    </>
  ),
  glass: ({ a, b }) => (
    <>
      <path d="M16 24 H84 C 84 50 68 60 54 61 V84 H70 V91 H30 V84 H46 V61 C 32 60 16 50 16 24 Z" fill={a} />
      <path d="M22 33 H78 C 74 48 62 54 50 54 C 38 54 26 48 22 33 Z" fill={b} />
      {[36, 50, 63].map((x, index) => (
        <circle key={x} cx={x} cy={44} r={index === 1 ? 4 : 3} fill="white" className="pop-rise" style={vars({ wait: `${index * -0.9}s` })} />
      ))}
    </>
  ),
  arches: ({ a, b }) =>
    [44, 30, 16].map((radius, index) => (
      <path
        key={radius}
        d={`M${50 - radius} 100 V54 A${radius} ${radius} 0 0 1 ${50 + radius} 54 V100 Z`}
        fill={[a, 'white', b][index]}
      />
    )),
  smile: ({ a, b, wait }) => (
    <>
      <circle cx="50" cy="50" r="40" fill={a} />
      <circle cx="36" cy="41" r="5.5" fill={b} className="pop-blink" style={vars({ wait })} />
      <circle cx="64" cy="41" r="5.5" fill={b} />
      <path d="M27 56 H73 A 23 23 0 0 1 27 56 Z" fill={b} />
    </>
  ),
};

export function Tile({ spec, index = 0, className }: { spec: TileSpec; index?: number; className?: string }) {
  const figure = FIGURES[spec.figure];

  return (
    <svg viewBox="0 0 100 100" className={cn('block', className)} style={{ background: spec.background }} aria-hidden="true">
      {figure({ a: spec.a, b: spec.b, wait: `${-(index % 7) * 0.7}s` })}
    </svg>
  );
}

/** A wall of tiles, five across on a phone and ten on a wide screen, `rows` deep on the phone. */
export function TileWall({ rows, wideRows, offset = 0, className }: { rows: number; wideRows: number; offset?: number; className?: string }) {
  const narrow = rows * 5;
  const wide = wideRows * 10;

  return (
    <div className={cn('grid grid-cols-5 sm:grid-cols-10', className)} aria-hidden="true">
      {Array.from({ length: Math.max(narrow, wide) }, (_, index) => (
        <Tile key={index} spec={tileAt(index * 4 + Math.floor(index / 5) + offset)} index={index} className={cn('w-full', index >= narrow && 'max-sm:hidden', index >= wide && 'sm:hidden')} />
      ))}
    </div>
  );
}

/** A photo cut out in the shape of a flower, over another one that spins. */
export function FlowerPhoto({ src, className }: { src: string; className?: string }) {
  const clipId = useId();

  return (
    <svg viewBox="0 0 100 100" className={cn('overflow-visible', className)} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <Petals distance={32} radius={14.5} />
        </clipPath>
      </defs>
      <g className="pop-spin" style={vars({ every: '40s' })}>
        <Petals distance={36} radius={15.5} fill="var(--primary)" />
      </g>
      <image href={src} x="3" y="3" width="94" height="94" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
    </svg>
  );
}

/** The four shapes behind the countdown's numbers. */
export function CountShape({ index, className }: { index: number; className?: string }) {
  const shapes = [
    <Petals key="flower" distance={34} radius={14.5} fill="var(--yellow)" />,
    <path key="burst" d={burstPath(16, 50, 41)} fill="var(--orange)" />,
    <Petals key="clover" petals={4} distance={24} radius={25} fill="var(--lime)" />,
    <Petals key="scallop" petals={14} distance={42} radius={8} fill="var(--primary)" />,
  ];

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g className="pop-spin" style={{ ...vars({ every: `${24 + index * 4}s` }), animationDirection: index % 2 ? 'reverse' : 'normal' }}>
        {shapes[index % shapes.length]}
      </g>
    </svg>
  );
}

/** A small flower that spins between the words of the ribbon. */
export function RibbonFlower({ className }: { className?: string }) {
  return (
    <svg viewBox="8 8 84 84" className={className} aria-hidden="true">
      <g className="pop-spin" style={vars({ every: '7s' })}>
        <Petals petals={6} distance={24} radius={15} fill="currentColor" />
      </g>
    </svg>
  );
}
