import { ArrowDown, CalendarDays, Clock, MapPin } from 'lucide-react';
import type { XvPhoto } from '../../../components/xv/ArchPhoto';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { Butterfly, FlyingButterflies, Meadow } from './MariposasArt';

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
  storyHref: string;
}

/**
 * The opening screen as a garden in bloom: butterflies flutter across, flowers open along the bottom, the photo sits
 * in an oval frame with a butterfly perched on it, and the first name is written in Pinyon Script.
 */
export function Hero({ name, firstName, monogram, photo, dayLabel, timeLabel, venueName, storyHref }: HeroProps) {
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: venueName ?? '' },
  ].filter((fact) => fact.value);

  return (
    <header id="inicio" className="mar-sky relative overflow-hidden px-5 pt-16 pb-36 sm:px-8 sm:pt-20">
      <FlyingButterflies />
      <Meadow className="h-40" />
      <div className="relative mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative mx-auto w-[min(300px,72vw)] animate-[fadeUp_1s_0.2s_both]">
          <div className="aspect-[3/4] overflow-hidden rounded-[50%] border-[6px] border-(--card) bg-(--secondary) shadow-xl ring-1 ring-(--border)">
            {photo ? (
              <img src={photo.src} alt={photo.alt} className="size-full object-cover" style={photo.position ? { objectPosition: photo.position } : undefined} />
            ) : (
              <span className="flex size-full items-center justify-center font-marcellus text-7xl text-(--primary)">{monogram}</span>
            )}
          </div>
          <div className="mar-perched absolute -top-4 -right-4 w-20 rotate-[24deg] sm:w-24">
            <Butterfly color="var(--wing-b)" />
          </div>
          <div className="mar-perched absolute bottom-6 -left-6 w-14 -rotate-[30deg]">
            <Butterfly color="var(--wing-c)" wait={-1.6} />
          </div>
        </div>

        <div className="text-center md:text-left">
          <p className="text-xs font-bold tracking-[0.35em] text-(--primary) uppercase animate-[fadeUp_0.9s_0.3s_both]">Mis XV años</p>
          <h1 className="mt-2 font-pinyon text-[clamp(72px,15vw,140px)] leading-[1.05] animate-[fadeUp_0.9s_0.4s_both]">{firstName}</h1>
          <p className="font-marcellus text-lg tracking-[0.2em] text-(--muted-foreground) uppercase animate-[fadeUp_0.9s_0.5s_both]">{name}</p>
          <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-pretty text-(--muted-foreground) md:mx-0 animate-[fadeUp_0.9s_0.55s_both]">
            Como una mariposa que estrena sus alas, empiezo una nueva etapa. Quiero que vueles conmigo esta noche.
          </p>
          {facts.length > 0 && (
            <ul className="mt-7 grid gap-2.5 text-sm font-semibold sm:mx-auto sm:max-w-sm md:mx-0 animate-[fadeUp_0.9s_0.6s_both]">
              {facts.map(({ Icon, value }) => (
                <li key={value} className="flex items-center justify-center gap-3 md:justify-start">
                  <span className="flex size-8 items-center justify-center rounded-full bg-(--card) shadow-sm">
                    <Icon className="size-4 text-(--primary)" aria-hidden="true" />
                  </span>
                  {value}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex flex-wrap justify-center gap-2 md:justify-start animate-[fadeUp_0.9s_0.7s_both]">
            <a href="#confirmar" onClick={scrollToHash} className={buttonClass('default', 'lg', 'rounded-full px-7')}>
              Confirmar asistencia
            </a>
            <a href={storyHref} onClick={scrollToHash} className={buttonClass('outline', 'lg', 'rounded-full')}>
              Ver más
              <ArrowDown aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
