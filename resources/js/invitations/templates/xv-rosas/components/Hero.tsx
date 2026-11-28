import { CalendarDays, Clock, MapPin } from 'lucide-react';
import type { XvPhoto } from '../../../components/xv/ArchPhoto';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { FallingPetals, Garland, Rose } from './RosasArt';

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
}

/**
 * The opening screen in a rose garden: garlands grow from two corners while petals drift down, the photo sits in an
 * oval with a cluster of roses at its foot, and the first name is set big in Abril Fatface.
 */
export function Hero({ name, firstName, monogram, photo, dayLabel, timeLabel, venueName }: HeroProps) {
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: venueName ?? '' },
  ].filter((fact) => fact.value);

  return (
    <header id="inicio" className="ros-blush relative overflow-hidden px-5 pt-16 pb-24 sm:px-8 sm:pt-20">
      <FallingPetals />
      <Garland className="absolute top-0 left-0 w-36 sm:w-60" />
      <Garland className="absolute right-0 bottom-0 w-36 -scale-100 sm:w-60" wait={0.5} />
      <div className="relative mx-auto grid max-w-5xl items-center gap-14 md:grid-cols-[1.1fr_0.9fr]">
        <div className="text-center md:text-left">
          <p className="text-xs font-semibold tracking-[0.4em] text-(--primary) uppercase animate-[fadeUp_0.9s_0.3s_both]">Mis XV años</p>
          <h1 className="mt-4 font-abril text-[clamp(64px,14vw,132px)] leading-[0.95] animate-[fadeUp_0.9s_0.4s_both]">{firstName}</h1>
          <p className="mt-4 text-sm font-semibold tracking-[0.3em] text-(--muted-foreground) uppercase animate-[fadeUp_0.9s_0.5s_both]">{name}</p>
          <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-pretty text-(--muted-foreground) md:mx-0 animate-[fadeUp_0.9s_0.55s_both]">
            Quince años, como una rosa que abre: despacio, con cuidado y rodeada de quienes la vieron crecer.
          </p>
          {facts.length > 0 && (
            <ul className="mt-7 grid gap-2 border-l-2 border-(--rose-light) pl-4 text-left text-sm font-semibold max-md:mx-auto max-md:w-fit">
              {facts.map(({ Icon, value }) => (
                <li key={value} className="flex items-center gap-2.5">
                  <Icon className="size-4 text-(--primary)" aria-hidden="true" />
                  {value}
                </li>
              ))}
            </ul>
          )}
          <a href="#confirmar" onClick={scrollToHash} className={buttonClass('default', 'lg', 'mt-8 rounded-full px-8 animate-[fadeUp_0.9s_0.7s_both]')}>
            Confirmar asistencia
          </a>
        </div>
        <div className="relative mx-auto w-[min(300px,74vw)] animate-[fadeUp_1s_0.2s_both]">
          <div className="rounded-[50%] border border-(--rose-light) p-2.5">
            <div className="aspect-[3/4] overflow-hidden rounded-[50%] bg-(--secondary)">
              {photo ? (
                <img src={photo.src} alt={photo.alt} className="size-full object-cover" style={photo.position ? { objectPosition: photo.position } : undefined} />
              ) : (
                <span className="flex size-full items-center justify-center font-abril text-7xl text-(--primary)">{monogram}</span>
              )}
            </div>
          </div>
          <div className="absolute -bottom-6 left-1/2 flex -translate-x-1/2 items-end">
            <Rose className="-mr-6 w-20" wait={0.6} />
            <Rose className="relative w-28" wait={0.3} />
            <Rose className="-ml-6 w-20" wait={0.8} />
          </div>
        </div>
      </div>
    </header>
  );
}
