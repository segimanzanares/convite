/*
 * Animated illustrations of the boda-hilo template, drawn in its tokens (--primary is the thread; --sky, --lilac,
 * --butter, --mint and their -deep tones are the cloths): a thread that sews itself as it scrolls into view, pulled by
 * a needle, sewing buttons, thread spools, a bow and one vignette per section, all of a single stroke. The motion
 * lives in this template's theme.css.
 */
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../../../components/ui/styles';
import { useScrollReveal } from '../../../hooks/useScrollReveal';
import { CLOTHS } from './cloths';

function timing(every: number, wait = 0): CSSProperties {
  return { '--every': `${every}s`, '--wait': `${wait}s` } as CSSProperties;
}

interface SewnProps {
  viewBox: string;
  className?: string;
  children: ReactNode;
  preserveAspectRatio?: string;
}

/** An SVG whose threads start sewing themselves once it scrolls into view. */
function Sewn({ viewBox, className, children, preserveAspectRatio }: SewnProps) {
  const { ref, isVisible } = useScrollReveal<SVGSVGElement>(0.3);

  return (
    <svg ref={ref} viewBox={viewBox} preserveAspectRatio={preserveAspectRatio} className={cn(className, isVisible && 'is-sewn')} aria-hidden="true">
      {children}
    </svg>
  );
}

function Thread({ d, width = 4, every = 2.2, wait = 0 }: { d: string; width?: number; every?: number; wait?: number }) {
  return <path d={d} pathLength={1} strokeWidth={width} className="hil-thread" style={timing(every, wait)} />;
}

/** A sewing button centered on 0 0, 100 across, sewn with a cross of thread. */
function ButtonShape({ cloth, holes = true }: { cloth: number; holes?: boolean }) {
  const { fill, deep } = CLOTHS[cloth % CLOTHS.length];

  return (
    <g>
      <circle r="50" fill={deep} />
      <circle r="47" cy="-3" fill={fill} />
      <circle r="35" cy="-2" fill="none" stroke={deep} strokeWidth="4" />
      {holes && (
        <>
          {[-10, 10].flatMap((x) => [-12, 8].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.6" fill="var(--foreground)" />))}
          <path d="M-10 -12 L 10 8 M10 -12 L -10 8" stroke="var(--primary)" strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

/** One button; without holes it leaves room for what the page writes on it. */
export function SewingButton({ className, cloth = 0, holes = true }: { className?: string; cloth?: number; holes?: boolean }) {
  return (
    <svg viewBox="-51 -53 102 104" className={className} aria-hidden="true">
      <ButtonShape cloth={cloth} holes={holes} />
    </svg>
  );
}

const HERO_THREAD =
  'M110 130 C 190 248 320 242 400 198 C 480 152 512 72 462 44 C 430 28 404 50 400 80 C 396 50 370 28 338 44 C 288 72 320 152 400 198 C 480 242 610 248 690 130';

/**
 * The couple as two sewing buttons: a needle comes out of one of them, draws a heart with the thread and ends at the
 * other. 800 × 250; its viewBox starts at 0 0 because the needle's offset-path is measured from there.
 */
export function ButtonsAndHeart({ className }: { className?: string }) {
  return (
    <Sewn viewBox="0 0 800 250" className={className}>
      <g transform="translate(110 130) scale(1.35)">
        <g className="hil-wobble" style={timing(6)}>
          <ButtonShape cloth={1} />
        </g>
      </g>
      <g transform="translate(690 130) scale(1.35)">
        <g className="hil-wobble" style={timing(6, -3)}>
          <ButtonShape cloth={2} />
        </g>
      </g>
      <Thread d={HERO_THREAD} width={6} every={3.6} wait={0.4} />
      <g className="hil-needle" style={{ ...timing(3.6, 0.4), offsetPath: `path("${HERO_THREAD}")` }}>
        <path d="M-8 0 C -8 -5 6 -5 62 0 C 6 5 -8 5 -8 0 Z" fill="var(--steel)" />
        <ellipse cx="1" cy="0" rx="5" ry="1.8" fill="var(--background)" />
      </g>
    </Sewn>
  );
}

const SEAMS = {
  loop: 'M-10 70 C 180 20 360 110 520 80 C 640 56 680 10 620 10 C 560 10 570 84 690 88 C 860 94 1010 24 1210 60',
  zigzag:
    'M-10 60 C 120 60 220 60 330 60 L 370 28 L 410 92 L 450 28 L 490 92 L 530 28 L 570 92 L 610 28 L 650 92 L 690 28 L 730 92 L 770 28 L 810 60 C 930 60 1060 60 1210 60',
  waves: 'M-10 60 C 80 10 130 10 200 60 S 340 110 410 60 S 550 10 620 60 S 760 110 830 60 S 970 10 1040 60 S 1140 90 1210 60',
};

/** A thread sewn across the page between two sections. */
export function Seam({ kind, className }: { kind: keyof typeof SEAMS; className?: string }) {
  return (
    <div className={cn('pointer-events-none overflow-hidden', className)} aria-hidden="true">
      <Sewn viewBox="0 0 1200 120" className="relative left-1/2 block w-[max(100%,760px)] -translate-x-1/2">
        <Thread d={SEAMS[kind]} width={4.5} every={3} />
      </Sewn>
    </div>
  );
}

/** The vignette over each section's title, 160 × 112; each stroke waits for the one before it. */
const VIGNETTES = {
  heart: ['M4 92 C 40 104 62 104 80 96 C 112 78 128 44 106 30 C 92 22 81 34 80 46 C 79 34 68 22 54 30 C 32 44 48 78 80 96 C 98 104 120 104 156 92'],
  house: ['M2 104 H34 V58 L22 68 L80 16 L138 68 L126 58 V104 H96 V76 C 96 60 64 60 64 76 V104 H50', 'M96 104 H158'],
  pin: ['M4 104 C 30 96 56 110 80 104 C 58 78 46 62 46 44 C 46 24 62 10 80 10 C 98 10 114 24 114 44 C 114 62 102 78 80 104 C 104 110 130 96 156 104', 'M80 32 A 12 12 0 1 1 79.9 32'],
  toast: ['M20 106 H52 M36 106 L46 72 C 28 64 28 42 40 18 L 68 27 C 66 52 60 72 46 72', 'M140 106 H108 M124 106 L114 72 C 132 64 132 42 120 18 L 92 27 C 94 52 100 72 114 72', 'M80 18 V6 M66 14 L60 6 M94 14 L100 6'],
  camera: ['M80 102 H22 V36 H52 L60 20 H100 L108 36 H138 V102 H80', 'M80 48 A 20 20 0 1 1 79.9 48', 'M122 48 H126'],
  hanger: ['M70 22 C 70 6 92 6 92 20 C 92 32 80 30 80 42 L 18 88 C 8 96 16 104 26 104 H 134 C 144 104 152 96 142 88 L 80 42'],
  gift: ['M80 50 H26 V106 H134 V50 H80 V106', 'M80 50 C 62 14 34 14 40 34 C 44 48 66 50 80 50 C 94 50 116 48 120 34 C 126 14 98 14 80 50'],
};

export function Vignette({ kind, className }: { kind: keyof typeof VIGNETTES; className?: string }) {
  return (
    <Sewn viewBox="-2 0 164 112" className={className}>
      {VIGNETTES[kind].map((d, index) => (
        <Thread key={d} d={d} width={4.5} every={index ? 0.8 : 1.8} wait={index ? 1 + index * 0.6 : 0.2} />
      ))}
    </Sewn>
  );
}

/** The thread tied in a bow, for the footer and the thanks of the RSVP. 400 × 190. */
export function Bow({ className }: { className?: string }) {
  return (
    <Sewn viewBox="0 10 400 180" className={className}>
      <Thread
        d="M4 128 C 70 136 150 124 200 96 C 150 34 72 18 72 68 C 72 116 150 118 200 96 C 250 118 328 116 328 68 C 328 18 250 34 200 96 C 250 124 330 136 396 128"
        width={6}
        every={2.8}
      />
      <Thread d="M200 96 C 190 130 174 158 144 178" width={6} every={0.8} wait={2.2} />
      <Thread d="M200 96 C 210 130 226 158 256 178" width={6} every={0.8} wait={2.5} />
      <g className="hil-beat">
        <circle cx="200" cy="96" r="11" fill="var(--primary)" />
      </g>
    </Sewn>
  );
}

/** A spool wound with thread of the given color, 72 × 92. */
export function Spool({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 72 92" className={className} aria-hidden="true">
      <rect x="14" y="14" width="44" height="64" rx="5" fill={color} />
      <path d="M14 26 L58 20 M14 36 L58 30 M14 46 L58 40 M14 56 L58 50 M14 66 L58 60 M16 76 L58 70" stroke="var(--foreground)" strokeOpacity="0.16" strokeWidth="2" />
      <rect x="14" y="14" width="44" height="64" rx="5" fill="none" stroke="var(--foreground)" strokeOpacity="0.12" strokeWidth="1.5" />
      <rect x="5" y="4" width="62" height="13" rx="6.5" fill="var(--wood)" />
      <rect x="5" y="75" width="62" height="13" rx="6.5" fill="var(--wood)" />
      <path d="M57 62 C 72 66 60 84 71 90" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** The stretch of thread that joins one moment of the program with the next, crossing from one side to the other. */
export function ProgramThread({ flipped }: { flipped: boolean }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn('hil-unroll size-full overflow-visible', flipped && '-scale-x-100')} aria-hidden="true">
      <path
        d="M50 0 C 50 26 0 22 0 50 C 0 78 50 74 50 100"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** The basting that holds the intro's two cloths together, undone stitch by stitch from the bottom up. */
export function Basting() {
  return (
    <div className="flex h-full flex-col justify-around py-3">
      {Array.from({ length: 18 }, (_, index) => (
        <span
          key={index}
          className={cn('hil-baste block h-1.5 w-12 rounded-full bg-(--primary)', index % 2 ? 'rotate-12' : '-rotate-12')}
          style={timing(0, (17 - index) * 0.04)}
        />
      ))}
    </div>
  );
}
