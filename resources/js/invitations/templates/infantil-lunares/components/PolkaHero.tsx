import type { CelebrantInfo } from '../../../types/birthday';
import { Balloon, Bow, Bunting, Cupcake, Heart } from './Illustrations';

/** Fixed confetti dots (left %, top %, size px, color), so the page renders the same every time. */
const CONFETTI = [
  [7, 30, 14, 'var(--primary)'], [90, 26, 18, '#ffc2cf'], [14, 62, 10, '#231a1d'], [84, 58, 12, 'var(--primary)'],
  [26, 18, 9, '#ffc2cf'], [72, 14, 10, '#231a1d'], [93, 78, 10, '#ffc2cf'], [5, 82, 12, 'var(--primary)'],
] as const;

/** The balloons floating up both sides of the hero: left %, bottom %, width, color, dotted, delay. */
const BALLOONS = [
  { side: 'left-[2%] bottom-[14%] w-14 sm:left-[8%] sm:w-20', color: 'var(--primary)', dotted: true, delay: '0s' },
  { side: 'left-[12%] bottom-[24%] hidden w-14 sm:block', color: '#231a1d', dotted: true, delay: '-2s' },
  { side: 'right-[2%] bottom-[18%] w-14 sm:right-[8%] sm:w-20', color: '#ffc2cf', dotted: false, delay: '-1s' },
  { side: 'right-[13%] bottom-[28%] hidden w-14 sm:block', color: 'var(--primary)', dotted: true, delay: '-3s' },
] as const;

/** A hem of round scallops, like a party dress, across the bottom of the hero. */
const SCALLOPS = `M0 120 V70 ${Array.from({ length: 18 }, () => 'a40 40 0 0 1 80 0').join(' ')} V120 Z`;

interface PolkaHeroProps {
  celebrant: CelebrantInfo;
  /** The admin's cover photo, shown in the dotted frame instead of the cupcake when there is one. */
  photoUrl: string | null;
  /** Turns true when the envelope opens, so the bow and the dots pop in while the guest watches. */
  play?: boolean;
}

/**
 * The opening screen: a cream page sprinkled with pink dots, a polka-dot bunting, balloons floating up the sides, a
 * dotted frame with the photo (or a cupcake) under a big fluttering bow, the name in Titan One and the age on a
 * beating heart. A scalloped hem leads into the page.
 */
export function PolkaHero({ celebrant, photoUrl, play = false }: PolkaHeroProps) {
  return (
    <section
      className={`${play ? 'is-playing ' : ''}lunares-backdrop relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-28 pb-40 text-center`}
    >
      <Bunting className="lunares-motion absolute inset-x-0 top-0 h-16 w-full origin-top animate-[lunaresSway_5s_ease-in-out_infinite] sm:h-20" />
      {CONFETTI.map(([left, top, size, color], index) => (
        <span
          key={index}
          className="lunares-pop absolute rounded-full"
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, background: color, animationDelay: `${index * -0.45}s` }}
        />
      ))}
      {BALLOONS.map((balloon, index) => (
        <Balloon
          key={index}
          className={`lunares-float absolute ${balloon.side}`}
          color={balloon.color}
          dotted={balloon.dotted}
          style={{ animationDelay: balloon.delay }}
        />
      ))}

      <div className="relative">
        <div className="relative mx-auto mt-6 w-[min(270px,66vw)] opacity-0 animate-[fadeUp_1s_0.2s_forwards]">
          <div className="lunares-dots-red aspect-square rounded-full p-[7%] shadow-[0_14px_30px_rgba(140,18,32,0.22)]">
            <div className="flex size-full items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,var(--primary-pale)_100%)]">
              {photoUrl ? (
                <img src={photoUrl} alt={celebrant.name} className="size-full object-cover" />
              ) : (
                <Cupcake className="lunares-motion w-[62%] animate-[lunaresBob_3.5s_ease-in-out_infinite]" />
              )}
            </div>
          </div>
          <div className="lunares-bow-drop absolute -top-[26%] left-1/2 w-[74%] -translate-x-1/2">
            <Bow className="w-full drop-shadow-[0_6px_8px_rgba(140,18,32,0.25)]" />
          </div>
        </div>

        <p className="mt-8 font-display text-[clamp(11px,1.6vw,14px)] font-semibold tracking-[0.35em] text-(--primary) uppercase opacity-0 animate-[fadeUp_1s_0.4s_forwards]">
          Lunares, moños y la fiesta de
        </p>
        <h1 className="mt-2 font-script text-[clamp(52px,10vw,104px)] leading-[1.1] text-(--primary-deep) [text-shadow:0_4px_0_var(--primary-light)] opacity-0 animate-[fadeUp_1.2s_0.6s_forwards]">
          {celebrant.firstName}
        </h1>
        {celebrant.age > 0 && (
          <div className="relative mx-auto mt-4 w-[clamp(124px,16vw,150px)] opacity-0 animate-[fadeUp_1.2s_0.8s_forwards]">
            <Heart className="lunares-beat w-full drop-shadow-[0_6px_10px_rgba(140,18,32,0.3)]" />
            <span className="absolute inset-0 flex flex-col items-center justify-center pb-[14%] text-white">
              <span className="font-display text-[11px] font-semibold tracking-[0.2em] uppercase">Cumple</span>
              <span className="font-script text-[clamp(36px,5vw,46px)] leading-none">{celebrant.age}</span>
            </span>
          </div>
        )}
        {celebrant.dateLabel && (
          <p className="mt-6 font-display text-[clamp(13px,2vw,17px)] font-medium tracking-[0.18em] text-(--foreground-soft) uppercase opacity-0 animate-[fadeUp_1s_1s_forwards]">
            {celebrant.dateLabel}
          </p>
        )}
      </div>

      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-14 w-full sm:h-20" aria-hidden="true">
        <path d={SCALLOPS} fill="var(--card)" />
      </svg>
    </section>
  );
}
