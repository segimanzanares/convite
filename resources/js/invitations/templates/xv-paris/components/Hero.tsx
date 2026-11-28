import { CalendarDays, Clock, MapPin } from 'lucide-react';
import type { XvPhoto } from '../../../components/xv/ArchPhoto';
import { buttonClass, capitalize } from '../../../components/ui/styles';
import { scrollToHash } from '../../../utils/scrollToHash';
import { Awning, Balloon, EiffelTower } from './ParisArt';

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
 * The opening screen under a café's striped awning: balloons float on one side, the Eiffel Tower draws itself on the
 * other, the photo sits in a round cameo and the first name is written in Parisienne.
 */
export function Hero({ name, firstName, monogram, photo, dayLabel, timeLabel, venueName }: HeroProps) {
  const facts = [
    { Icon: CalendarDays, value: capitalize(dayLabel) },
    { Icon: Clock, value: timeLabel },
    { Icon: MapPin, value: venueName ?? '' },
  ].filter((fact) => fact.value);

  return (
    <header id="inicio" className="par-sky relative overflow-hidden pb-20">
      <Awning className="relative z-10 drop-shadow-sm" />
      <Balloon className="absolute top-20 left-[5%] w-14 sm:w-20" />
      <Balloon className="absolute top-60 left-[16%] w-9 max-sm:hidden" color={2} wait={-3} />
      <Balloon className="absolute top-28 right-[24%] w-10 max-md:hidden" color={1} wait={-1.5} />
      <EiffelTower className="absolute right-[-4%] bottom-0 h-[70%] max-h-[560px] opacity-25 sm:right-[4%] md:opacity-90" />

      <div className="relative mx-auto max-w-3xl px-5 pt-10 text-center sm:px-8">
        <div className="mx-auto w-[min(220px,56vw)] rounded-full bg-[repeating-conic-gradient(var(--stripe)_0_10deg,var(--cream)_10deg_20deg)] p-2.5 shadow-lg animate-[fadeUp_1s_0.2s_both]">
          <div className="aspect-square overflow-hidden rounded-full border-4 border-(--card) bg-(--secondary)">
            {photo ? (
              <img src={photo.src} alt={photo.alt} className="size-full object-cover" style={photo.position ? { objectPosition: photo.position } : undefined} />
            ) : (
              <span className="flex size-full items-center justify-center font-prata text-6xl text-(--primary)">{monogram}</span>
            )}
          </div>
        </div>
        <p className="mt-8 text-xs font-bold tracking-[0.4em] text-(--primary) uppercase animate-[fadeUp_0.9s_0.3s_both]">Bienvenue · Mis XV años</p>
        <h1 className="mt-1 font-parisienne text-[clamp(72px,16vw,150px)] leading-[1.05] animate-[fadeUp_0.9s_0.4s_both]">{firstName}</h1>
        <p className="font-prata text-base tracking-[0.25em] text-(--muted-foreground) uppercase animate-[fadeUp_0.9s_0.5s_both]">{name}</p>
        {facts.length > 0 && (
          <ul className="mt-8 flex flex-wrap justify-center gap-2 animate-[fadeUp_0.9s_0.6s_both]">
            {facts.map(({ Icon, value }) => (
              <li key={value} className="inline-flex items-center gap-2 rounded-full bg-(--card) px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-(--border)">
                <Icon className="size-4 text-(--primary)" aria-hidden="true" />
                {value}
              </li>
            ))}
          </ul>
        )}
        <a href="#confirmar" onClick={scrollToHash} className={buttonClass('default', 'lg', 'mt-9 rounded-full px-8 animate-[fadeUp_0.9s_0.7s_both]')}>
          Confirmar asistencia
        </a>
      </div>
    </header>
  );
}
