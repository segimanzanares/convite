import { useEffect, useRef } from 'react';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import type { XvPhoto } from '../../../components/xv/ArchPhoto';
import { Reveal } from '../../../components/shared/Reveal';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import frameVideo from '../assets/background.mp4';
import framePoster from '../assets/background-poster.webp';
import { FlyingButterflies, Pearl, PearlStrand } from './PerlaArt';

interface HeroProps {
  name: string;
  firstName: string;
  monogram: string;
  photo: XvPhoto | null;
  /** e.g. "sábado 6 de noviembre de 2027". */
  dayLabel: string;
  /** e.g. "19:00 hrs". */
  timeLabel: string;
  venueName?: string;
  /** Whether the frame's video may play: once the envelope is opened, so it starts with the invitation. */
  isPlaying: boolean;
}

/**
 * The opening screen: the frame of the hero video (pink tulips, bows and lace, paper butterflies flying across it),
 * looping behind the first name in Great Vibes; on wide screens it stands as a portrait column over its own blurred
 * poster. Below it, the photo in a pearl-strung oval beside the full name, the date and the place.
 */
export function Hero({ name, firstName, monogram, photo, dayLabel, timeLabel, venueName, isPlaying }: HeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: venueName ?? '' },
  ].filter((fact) => fact.value);

  useEffect(() => {
    const video = videoRef.current;
    if (!isPlaying || !video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Autoplay may be refused (e.g. data saver); the poster then stays as a still frame.
    video.play().catch(() => {});
  }, [isPlaying]);

  return (
    <>
      <header id="inicio" className="relative flex h-svh justify-center overflow-hidden bg-(--background)">
        <img src={framePoster} alt="" className="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl" aria-hidden="true" />
        <div className="prl-frame-shadow relative aspect-[9/16] h-full max-sm:w-full max-sm:shadow-none">
          <video
            ref={videoRef}
            src={frameVideo}
            poster={framePoster}
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            className="absolute inset-0 size-full object-cover"
            aria-hidden="true"
          />
          <div className="relative flex h-full flex-col items-center justify-center px-[18%] text-center">
            <p className="text-[11px] font-semibold tracking-[0.4em] text-(--primary) uppercase animate-[fadeUp_0.9s_0.3s_both]">Mis XV años</p>
            <h1 className="mt-3 font-script text-[clamp(56px,17vw,96px)] leading-[0.95] text-(--primary-deep) animate-[fadeUp_0.9s_0.45s_both]">
              {firstName}
            </h1>
            <PearlStrand className="mt-4 w-[min(170px,42vw)]" />
            {dayLabel && (
              <p className="mt-4 font-gilda text-[clamp(15px,4vw,19px)] leading-snug text-(--foreground) animate-[fadeUp_0.9s_0.6s_both]">
                {capitalize(dayLabel)}
              </p>
            )}
          </div>
        </div>
      </header>

      <section className="prl-blush relative overflow-hidden px-5 py-20 sm:px-8 sm:py-24">
        <FlyingButterflies />
        <div className="relative mx-auto grid max-w-5xl items-center gap-14 md:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="relative mx-auto w-[min(300px,74vw)]">
            <div className="rounded-[50%] border-2 border-dotted border-(--pearl-shade) p-2.5">
              <div className="aspect-[3/4] overflow-hidden rounded-[50%] bg-(--secondary)">
                {photo ? (
                  <img src={photo.src} alt={photo.alt} className="size-full object-cover" style={photo.position ? { objectPosition: photo.position } : undefined} />
                ) : (
                  <span className="flex size-full items-center justify-center font-script text-8xl text-(--primary)">{monogram}</span>
                )}
              </div>
            </div>
            <Pearl className="absolute -bottom-3 left-1/2 w-12 -translate-x-1/2" wait={0.4} />
          </Reveal>
          <Reveal className="text-center md:text-left">
            <p className="text-xs font-semibold tracking-[0.35em] text-(--primary) uppercase">Te invito a celebrar</p>
            <h2 className="mt-4 font-gilda text-[clamp(32px,6vw,52px)] leading-[1.05] text-balance">{name}</h2>
            <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-pretty text-(--muted-foreground) md:mx-0">
              Una perla tarda años en formarse, capa tras capa. Así llegaron mis quince: despacio y rodeada de quienes los hicieron brillar.
            </p>
            {facts.length > 0 && (
              <ul className="mt-7 grid gap-2 border-l-2 border-(--butterfly-light) pl-4 text-left text-sm font-semibold max-md:mx-auto max-md:w-fit">
                {facts.map(({ Icon, value }) => (
                  <li key={value} className="flex items-center gap-2.5">
                    <Icon className="size-4 text-(--primary)" aria-hidden="true" />
                    {value}
                  </li>
                ))}
              </ul>
            )}
            <a href="#confirmar" onClick={scrollToHash} className={buttonClass('default', 'lg', 'mt-8 rounded-full px-8')}>
              Confirmar asistencia
            </a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
