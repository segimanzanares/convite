import type { ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { CalendarPlus } from 'lucide-react';
import logoHorizontal from '../../../assets/images/logo-horizontal.webp';
import { Reveal } from '../../../components/shared/Reveal';
import { Card, Section } from '../../../components/ui/primitives';
import { buttonClass } from '../../../components/ui/styles';
import { useConviteUrl } from '../../../hooks/useConviteUrl';
import { useCountdown } from '../../../hooks/useCountdown';
import type { Venue } from '../../../types/wedding';
import { downloadEventCalendar, type CalendarOccasion } from '../../../utils/calendar';
import { Heart, Paw, PawTrail, SleepyCloud } from './OsitoArt';

/** The small uppercase eyebrow in dusty blue. */
export const EYEBROW = 'text-xs font-bold tracking-[0.28em] text-(--primary) uppercase';

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  /** An illustration over the eyebrow. */
  art?: ReactNode;
}

/** An eyebrow, a Fuzzy Bubbles title and a muted lead, centered, with two paw prints and a heart. */
export function SectionTitle({ eyebrow, title, description, art }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
      {art}
      <p className={EYEBROW}>{eyebrow}</p>
      <h2 className="mt-3 font-fuzzy-bubbles text-[clamp(32px,6vw,50px)] leading-[1.08] font-bold text-balance">{title}</h2>
      <div className="mt-3 flex items-center justify-center gap-2" aria-hidden="true">
        <Paw className="size-4 -rotate-12" />
        <Heart className="size-4" />
        <Paw className="size-4 rotate-12" />
      </div>
      {description && <p className="mt-4 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

const UNITS = ['Días', 'Horas', 'Minutos', 'Segundos'] as const;

interface CountdownSectionProps {
  targetDateTime: string;
  calendar: CalendarOccasion;
  venues: Venue[];
}

/** "Pasito a pasito": paw prints walk toward a heart over four cards that count down. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <Section className="bg-(--muted)">
      <SectionTitle eyebrow="Cuenta regresiva" title="Pasito a pasito" description="Cada día falta menos para darte el primer abrazo de oso." />
      <Reveal className="mx-auto max-w-3xl">
        <PawTrail className="mx-auto -mt-4 mb-4 w-[min(300px,80vw)]" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="timer" aria-label="Tiempo que falta para el baby shower">
          {UNITS.map((label, index) => (
            <Card key={label} className="relative overflow-hidden border-2 py-6 text-center">
              <span className="absolute inset-x-0 top-0 h-2 bg-(--secondary)" aria-hidden="true" />
              <p className="font-fuzzy-bubbles text-[clamp(42px,7.5vw,58px)] leading-none font-bold text-(--primary) tabular-nums">
                {String(values[index]).padStart(2, '0')}
              </p>
              <p className="mt-2 text-xs font-semibold tracking-[0.18em] text-(--muted-foreground) uppercase">{label}</p>
            </Card>
          ))}
        </div>
        {venues.length > 0 && calendar.dateTime && (
          <div className="mt-8 text-center">
            <button type="button" onClick={() => downloadEventCalendar(calendar, venues)} className={buttonClass('outline', 'lg', 'rounded-full')}>
              <CalendarPlus aria-hidden="true" />
              Guardar la fecha
            </button>
          </div>
        )}
      </Reveal>
    </Section>
  );
}

interface FooterProps {
  names: string;
  dateLabel: string;
  closingMessage: string;
  tagline: string | null;
}

/** A starry night to close: the bear asleep on a cloud, the closing words, the names and the date. */
export function Footer({ names, dateLabel, closingMessage, tagline }: FooterProps) {
  const conviteUrl = useConviteUrl();

  return (
    <footer className="ui-dark px-5 pt-14 pb-28 text-center">
      <SleepyCloud className="mx-auto w-[min(260px,70vw)]" />
      <p className="mt-6 font-fuzzy-bubbles text-2xl font-bold text-(--primary)">Dulces sueños, osito</p>
      <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-pretty">{closingMessage}</p>
      <p className="mt-8 font-fuzzy-bubbles text-5xl font-bold">{names}</p>
      {dateLabel && <p className="mt-3 text-sm tracking-[0.25em] text-(--muted-foreground) tabular-nums">{dateLabel}</p>}
      {tagline && <p className="mx-auto mt-4 max-w-sm text-sm text-pretty text-(--muted-foreground)">{tagline}</p>}
      <div className="mx-auto mt-12 h-px max-w-xs bg-(--border)" />
      <p className="mt-6 text-xs text-(--muted-foreground)">Hecho con cariño en</p>
      <Link href={conviteUrl} className="mx-auto mt-2 block w-fit">
        <img src={logoHorizontal} alt="Convite" className="h-7 opacity-60 brightness-0 invert" />
      </Link>
    </footer>
  );
}
