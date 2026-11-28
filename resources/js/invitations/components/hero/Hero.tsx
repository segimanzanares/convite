import type { CSSProperties, ReactNode } from 'react';
import type { CoupleInfo } from '../../types/wedding';

/**
 * The night behind the names: the theme's dark tones from top to bottom, a gold glow behind the photo, two warmer
 * ones rising from the lower corners and a soft vignette. Built from the theme's tokens, so a custom primary tints it.
 */
const BACKGROUND: CSSProperties = {
  backgroundImage: [
    'radial-gradient(ellipse 55% 40% at 50% 24%, color-mix(in srgb, var(--primary) 24%, transparent), transparent 70%)',
    'radial-gradient(ellipse 60% 45% at 0% 100%, color-mix(in srgb, var(--primary-deep) 32%, transparent), transparent 70%)',
    'radial-gradient(ellipse 60% 45% at 100% 100%, color-mix(in srgb, var(--primary-deep) 32%, transparent), transparent 70%)',
    'radial-gradient(ellipse 90% 80% at 50% 50%, transparent 55%, color-mix(in srgb, var(--dark-from) 80%, black))',
    'linear-gradient(175deg, var(--dark-to), var(--dark-from) 65%, color-mix(in srgb, var(--dark-from) 70%, black))',
  ].join(', '),
};

interface HeroProps {
  couple: CoupleInfo;
  /** The couple's photo, in an oval gold frame above the names. */
  photoUrl?: string | null;
  /** Shown between the names and the date, in place of the plain gold rule. */
  ornament?: ReactNode;
}

export function Hero({ couple, photoUrl, ornament }: HeroProps) {
  const [firstName, secondName] = couple.names;

  return (
    <section className="min-h-screen max-w-full flex flex-col items-center justify-center relative pt-20 pb-36 px-10 overflow-hidden text-center" style={BACKGROUND}>
      {photoUrl && (
        <div className="relative z-10 mb-8 w-[min(200px,48vw)] md:w-60 rounded-[50%] border border-(--primary)/60 p-2 opacity-0 animate-[fadeUp_1.2s_0.1s_forwards] shadow-[0_0_60px_color-mix(in_srgb,var(--primary)_25%,transparent)]">
          <img
            src={photoUrl}
            alt={`${firstName} y ${secondName}`}
            className="aspect-[4/5] w-full rounded-[50%] border-2 border-(--primary) object-cover"
          />
        </div>
      )}

      <p className="font-display text-[clamp(9px,1.2vw,14px)] tracking-[0.5em] text-(--card) uppercase opacity-0 animate-[fadeUp_1.2s_0.3s_forwards] mb-6">
        Con gran alegría anunciamos
      </p>

      <div className="w-[120px] h-px mx-auto bg-[linear-gradient(to_right,transparent,var(--primary),transparent)] opacity-0 animate-[fadeUp_1.2s_0.5s_forwards] mb-[30px]" />

      <h1 className="font-script text-[clamp(64px,10vw,120px)] text-(--primary-deep) leading-none text-center opacity-0 animate-[fadeUp_1.4s_0.8s_forwards] [text-shadow:0_2px_30px_color-mix(in_srgb,var(--primary)_20%,transparent)]">
        <span className="font-bold">{firstName}</span>
        <span className="block text-[clamp(40px,6vw,72px)] text-(--primary-light) my-[-10px] opacity-0 animate-[fadeUp_1.4s_1s_forwards]">
          &amp;
        </span>
        <span className="font-bold">{secondName}</span>
      </h1>

      {ornament ?? (
        <div className="w-[120px] h-px mx-auto bg-[linear-gradient(to_right,transparent,var(--primary),transparent)] opacity-0 animate-[fadeUp_1.2s_1.1s_forwards] mt-[30px]" />
      )}

      <div className="mt-10 opacity-0 animate-[fadeUp_1.2s_1.3s_forwards] text-center">
        <p className="font-display text-[clamp(13px,2vw,18px)] tracking-[0.4em] text-(--card) font-light">
          {couple.dateLabel}
        </p>
      </div>

      <div className="absolute bottom-10 flex flex-col items-center gap-2 opacity-0 animate-[fadeIn_1s_2.5s_forwards]">
        <span className="font-display text-[10px] tracking-[0.4em] text-(--primary) uppercase">Descubrir</span>
        <div className="w-px h-10 bg-[linear-gradient(to_bottom,var(--primary),transparent)] animate-[pulse_2s_infinite]" />
      </div>
    </section>
  );
}
