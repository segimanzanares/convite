import type { CelebrantInfo } from '../../../types/birthday';
import { Bunting, CheckeredFlag, RaceCar, Trophy } from './Illustrations';

interface RaceHeroProps {
  celebrant: CelebrantInfo;
  /** The admin's cover photo, shown inside the tire instead of the race car when there is one. */
  photoUrl: string | null;
  /** Turns true when the envelope opens, so the flags drop in and the car drives onto the road while the guest watches. */
  play?: boolean;
}

/** Distant buttes and dunes along the horizon, behind the road. */
const HORIZON =
  'M0 160 V96 L90 96 L104 60 L176 60 L190 96 L330 100 C 420 84 500 84 590 100 L760 100 L774 54 L860 54 L876 100 L1040 104 C 1140 88 1240 86 1330 98 L1440 98 V160 Z';

/**
 * The opening screen: a sunny sky over the desert, a garland of checkered pennants, the photo (or the race car,
 * carrying the age as its number) inside a spinning tire between two crossed checkered flags, the name in Racing
 * Sans One and the age on a trophy. A road with a red and white curb runs along the bottom, where a car drives by.
 */
export function RaceHero({ celebrant, photoUrl, play = false }: RaceHeroProps) {
  return (
    <section
      className={`${play ? 'is-playing ' : ''}relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#cfeaff_0%,#eaf6ff_42%,#fff3df_100%)] px-6 pt-28 pb-48 text-center`}
    >
      <div className="absolute top-[18%] right-[8%] size-20 rounded-full bg-[#ffe08a] shadow-[0_0_60px_20px_rgba(255,214,102,0.45)] sm:size-28" aria-hidden="true" />
      <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="absolute inset-x-0 bottom-28 h-28 w-full sm:bottom-32 sm:h-36" aria-hidden="true">
        <path d={HORIZON} fill="#f3d3a6" />
        <path d="M0 160 V122 C 240 108 480 112 720 124 C 960 136 1200 116 1440 120 V160 Z" fill="#ecc28e" />
      </svg>
      <Bunting className="carreras-motion absolute inset-x-0 top-0 h-16 w-full origin-top animate-[carrerasSway_5s_ease-in-out_infinite] sm:h-20" />

      <div className="relative">
        <div className="relative mx-auto mt-4 w-[min(250px,62vw)] opacity-0 animate-[fadeUp_1s_0.2s_forwards]">
          <CheckeredFlag className="carreras-flag-left absolute -top-[8%] -left-[24%] w-[44%] sm:-left-[34%] sm:w-[52%]" flip />
          <CheckeredFlag className="carreras-flag-right absolute -top-[8%] -right-[24%] w-[44%] sm:-right-[34%] sm:w-[52%]" />
          <div className="carreras-tire relative aspect-square rounded-full p-[11%] shadow-[0_16px_30px_rgba(31,36,48,0.3)]">
            <div className="relative flex size-full items-center justify-center overflow-hidden rounded-full border-[6px] border-[#cfd4de] bg-[linear-gradient(180deg,#dff1ff_0%,#ffffff_60%,#fff3df_100%)]">
              {photoUrl ? (
                <img src={photoUrl} alt={celebrant.name} className="size-full object-cover" />
              ) : (
                <>
                  <span className="carreras-speed absolute top-[38%] left-[4%] h-1 w-[18%] rounded-full bg-(--primary)/40" />
                  <span className="carreras-speed absolute top-[50%] left-[2%] h-1 w-[24%] rounded-full bg-(--racing-yellow) [animation-delay:-0.3s]" />
                  <span className="carreras-speed absolute top-[62%] left-[6%] h-1 w-[16%] rounded-full bg-(--primary)/40 [animation-delay:-0.6s]" />
                  <RaceCar className="relative w-[80%]" number={celebrant.age > 0 ? celebrant.age : undefined} />
                </>
              )}
            </div>
          </div>
        </div>

        <p className="mt-8 font-display text-[clamp(11px,1.6vw,14px)] font-semibold tracking-[0.35em] text-(--primary) uppercase opacity-0 animate-[fadeUp_1s_0.4s_forwards]">
          Arrancan los motores para
        </p>
        <h1 className="mt-2 font-script text-[clamp(58px,11vw,116px)] leading-[1.05] text-(--primary-deep) [text-shadow:0_4px_0_var(--racing-yellow)] opacity-0 animate-[fadeUp_1.2s_0.6s_forwards]">
          {celebrant.firstName}
        </h1>
        {celebrant.age > 0 && (
          <div className="relative mx-auto mt-3 w-[clamp(120px,15vw,140px)] opacity-0 animate-[fadeUp_1.2s_0.8s_forwards]">
            <Trophy className="carreras-motion w-full animate-[carrerasBounce_3s_ease-in-out_infinite] drop-shadow-[0_6px_10px_rgba(224,162,26,0.35)]" />
            <span className="absolute inset-x-0 top-[12%] flex flex-col items-center text-(--primary-deep)">
              <span className="font-display text-[10px] font-bold tracking-[0.2em] uppercase">Cumple</span>
              <span className="font-script text-[clamp(34px,4.6vw,42px)] leading-none">{celebrant.age}</span>
            </span>
          </div>
        )}
        {celebrant.dateLabel && (
          <p className="mt-5 font-display text-[clamp(13px,2vw,17px)] font-semibold tracking-[0.18em] text-(--foreground-soft) uppercase opacity-0 animate-[fadeUp_1s_1s_forwards]">
            {celebrant.dateLabel}
          </p>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0" aria-hidden="true">
        <div className="carreras-curb h-3" />
        <div className="carreras-road relative h-24 overflow-hidden sm:h-28">
          <RaceCar className="carreras-drive absolute bottom-3 w-28 sm:w-36" />
        </div>
        <div className="carreras-curb h-3" />
      </div>
    </section>
  );
}
