import { useState, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { CalendarPlus, Clock, MapPin, Navigation, TriangleAlert } from 'lucide-react';
import logoHorizontal from '../../../assets/images/logo-horizontal.webp';
import { Lightbox } from '../../../components/gallery/Lightbox';
import type { HonorGroup } from '../../../components/xv/HonorSection';
import { Reveal } from '../../../components/shared/Reveal';
import { Card, Section } from '../../../components/ui/primitives';
import { buttonClass, cn } from '../../../components/ui/styles';
import { useConviteUrl } from '../../../hooks/useConviteUrl';
import { useCountdown } from '../../../hooks/useCountdown';
import type { XvStory } from '../../../types/invitation';
import type { DressCodeData, GalleryImage, ProgramItem, Venue } from '../../../types/wedding';
import { downloadEventCalendar, type CalendarOccasion } from '../../../utils/calendar';
import { Chandelier, Glints, IceHexagon, Snowfall, Snowflake } from './CristalArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-tenor font-normal tracking-wide';
/** The small uppercase eyebrow in steel blue. */
export const EYEBROW = 'text-xs font-semibold tracking-[0.35em] text-(--primary) uppercase';

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
}

/** A snowflake, an eyebrow, a Tenor Sans title and a muted lead, centered. */
export function SectionTitle({ eyebrow, title, description }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      <Snowflake className="mx-auto size-7 text-(--ice-deep)" />
      <p className={cn('mt-4', EYEBROW)}>{eyebrow}</p>
      <h2 className="mt-3 font-tenor text-[clamp(30px,5vw,46px)] leading-[1.12] tracking-wide text-balance">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

/** The celebrant's letter on a glass panel over the frost, beside her photo cut as a hexagon of ice. */
export function StorySection({ story, monogram }: { story: XvStory; monogram: string }) {
  return (
    <section id="historia" className="cri-frost relative scroll-mt-4 overflow-hidden px-5 py-20 sm:px-8 sm:py-28">
      <Glints />
      <div className="relative mx-auto max-w-5xl">
        <SectionTitle eyebrow={story.eyebrow} title={story.title} />
        <div className="grid items-center gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <IceHexagon className="mx-auto aspect-[0.866] w-[min(280px,70vw)]">
              {story.photo ? (
                <img
                  src={story.photo.src}
                  alt={story.photo.alt}
                  loading="lazy"
                  className="size-full object-cover"
                  style={story.photo.position ? { objectPosition: story.photo.position } : undefined}
                />
              ) : (
                <span className="flex size-full items-center justify-center bg-(--secondary) font-tenor text-6xl text-(--primary)">{monogram}</span>
              )}
            </IceHexagon>
          </Reveal>
          <Reveal className="cri-glass rounded-(--radius) border border-(--border) p-6 shadow-sm sm:p-10">
            <p className="font-tenor text-2xl tracking-wide text-(--primary)">{story.opening}</p>
            <div className="mt-5 grid gap-4 text-[17px] leading-relaxed text-(--muted-foreground)">
              {story.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-pretty">
                  {paragraph}
                </p>
              ))}
            </div>
            {story.signature && <p className="mt-6 font-tenor text-xl tracking-[0.2em] uppercase">{story.signature}</p>}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** The parents between two snowflakes, and the godparents on frosted cards below. */
export function HonorSection({ parents, godparents }: { parents: HonorGroup; godparents: HonorGroup[] }) {
  return (
    <Section id="familia">
      <SectionTitle
        eyebrow="Con la bendición de Dios"
        title="Y de quienes me guían"
        description="Gracias por cuidarme en cada invierno y por acompañarme a brillar en este día."
      />
      <Reveal className="mx-auto max-w-2xl text-center">
        <div className="flex items-center justify-center gap-4">
          <Snowflake className="size-5 text-(--ice-deep)" />
          <p className={EYEBROW}>{parents.role}</p>
          <Snowflake className="size-5 text-(--ice-deep)" />
        </div>
        <div className="mt-5 grid gap-2">
          {parents.names.map((name) => (
            <p key={name} className="font-tenor text-[clamp(24px,4vw,34px)] leading-tight tracking-wide">
              {name}
            </p>
          ))}
        </div>
      </Reveal>
      {godparents.length > 0 && (
        <Reveal className={cn('mx-auto mt-14 grid max-w-4xl gap-4', godparents.length > 1 && 'sm:grid-cols-2', godparents.length > 2 && 'lg:grid-cols-3')}>
          {godparents.map((group, index) => (
            <Card key={`${index}-${group.role}`} className="bg-[linear-gradient(160deg,var(--card),var(--secondary))] p-6 text-center">
              <p className="text-[11px] font-semibold tracking-[0.25em] text-(--primary) uppercase">{group.role}</p>
              <p className="mt-2 font-medium">{group.names.join(' y ')}</p>
            </Card>
          ))}
        </Reveal>
      )}
    </Section>
  );
}

/** The venues as cards with the photo (or the map) on top and an ice badge with the venue's emoji. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares" className="bg-(--muted)">
      <SectionTitle eyebrow="Dónde celebraremos" title="Te espero en" description="Toca «Cómo llegar» y la ruta se abre en tu teléfono." />
      <Reveal className={cn('mx-auto grid gap-6', venues.length > 1 ? 'max-w-4xl sm:grid-cols-2' : 'max-w-md')}>
        {venues.map((venue) => (
          <Card key={`${venue.tag}-${venue.name}`} className="flex flex-col overflow-hidden">
            <div className="relative aspect-[16/10] bg-(--secondary)">
              {venue.image ? (
                <img src={venue.image} alt={venue.imageAlt ?? venue.name} loading="lazy" className="absolute inset-0 size-full object-cover" />
              ) : venue.mapEmbedUrl ? (
                <iframe
                  src={venue.mapEmbedUrl}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  title={venue.mapTitle}
                  className="absolute inset-0 size-full border-0"
                />
              ) : null}
            </div>
            <div className="relative flex flex-1 flex-col items-center px-6 pt-10 pb-6 text-center">
              <span className="cri-hex absolute -top-7 left-1/2 flex size-14 -translate-x-1/2 items-center justify-center bg-(--ice) text-2xl" aria-hidden="true">
                {venue.icon || '❄️'}
              </span>
              <p className={EYEBROW}>{venue.tag}</p>
              <h3 className="mt-3 font-tenor text-2xl leading-tight tracking-wide">{venue.name}</h3>
              {venue.time && (
                <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
                  <Clock className="size-4 text-(--primary)" aria-hidden="true" />
                  {venue.time}
                </p>
              )}
              {venue.addressLines.length > 0 && (
                <p className="mt-2 flex gap-2 text-sm text-(--muted-foreground)">
                  <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>
                    {venue.addressLines.map((line, index) => (
                      <span key={`${index}-${line}`} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </p>
              )}
              {venue.directionsUrl && (
                <a
                  href={venue.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass('outline', 'default', 'mt-auto rounded-full max-sm:mt-5 sm:mt-6')}
                >
                  <Navigation aria-hidden="true" />
                  Cómo llegar
                </a>
              )}
            </div>
          </Card>
        ))}
      </Reveal>
    </Section>
  );
}

/** The program down a silver line, each moment marked with a snowflake. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Section id="programa">
      <SectionTitle eyebrow="El programa" title="Así será mi noche" description="Un momento tras otro, para que no te pierdas ninguno." />
      <Reveal className="mx-auto max-w-xl">
        <ol className="relative grid gap-9 border-l border-(--silver) pl-9">
          {items.map((item) => (
            <li key={`${item.time}-${item.title}`} className="relative">
              <span className="absolute top-0 -left-[53px] flex size-9 items-center justify-center rounded-full bg-(--background) text-(--ice-deep)" aria-hidden="true">
                <Snowflake className="size-7" />
              </span>
              <p className="text-sm font-semibold tracking-[0.2em] text-(--primary) tabular-nums">{item.time}</p>
              <h3 className="mt-1 flex items-center gap-2 font-tenor text-xl tracking-wide">
                {item.icon && <span aria-hidden="true">{item.icon}</span>}
                {item.title}
              </h3>
              {item.description && <p className="mt-1 text-sm leading-relaxed text-(--muted-foreground)">{item.description}</p>}
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}

const UNITS = ['Días', 'Horas', 'Minutos', 'Segundos'] as const;

interface CountdownSectionProps {
  targetDateTime: string;
  calendar: CalendarOccasion;
  venues: Venue[];
}

/** A winter night with snow falling: the countdown in four hexagons of ice that a light sweeps across. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <section className="ui-dark relative overflow-hidden px-5 py-20 text-center sm:px-8 sm:py-24">
      <Snowfall />
      <Reveal className="relative mx-auto max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.35em] text-(--primary) uppercase">Cuenta regresiva</p>
        <p className="mt-3 font-tenor text-[clamp(30px,5vw,46px)] tracking-wide">Falta poco para brillar</p>
        <div className="mt-10 grid grid-cols-4 gap-2 sm:gap-5" role="timer" aria-label="Tiempo que falta para mis XV años">
          {UNITS.map((label, index) => (
            <div key={label}>
              <IceHexagon className="mx-auto aspect-[0.866] w-full max-w-28">
                <span className="flex size-full items-center justify-center bg-(--secondary) font-tenor text-[clamp(24px,6vw,44px)] tabular-nums">
                  {String(values[index]).padStart(2, '0')}
                </span>
              </IceHexagon>
              <p className="mt-3 text-[10px] font-semibold tracking-[0.2em] text-(--muted-foreground) uppercase sm:text-xs">{label}</p>
            </div>
          ))}
        </div>
        {venues.length > 0 && calendar.dateTime && (
          <button
            type="button"
            onClick={() => downloadEventCalendar(calendar, venues)}
            className={buttonClass('outline', 'lg', 'mt-10 rounded-full border-(--border) bg-transparent text-(--foreground) hover:bg-(--accent)')}
          >
            <CalendarPlus aria-hidden="true" />
            Guardar la fecha
          </button>
        )}
      </Reveal>
    </section>
  );
}

/** The photos as a masonry of frosted tiles, a light sweeping across each; every photo opens the shared lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Section id="galeria">
      <SectionTitle eyebrow="Mis recuerdos" title="Quince años en fotos" description="Algunos de los momentos que me trajeron hasta aquí." />
      <Reveal>
        <div className="columns-2 gap-3 sm:columns-3 sm:gap-4">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
              className={cn(
                'group cri-shine relative mb-3 block w-full cursor-zoom-in break-inside-avoid overflow-hidden rounded-(--radius) border-4 border-(--ice-light) bg-(--secondary) shadow-md outline-none focus-visible:ring-[3px] focus-visible:ring-(--ring)/50 sm:mb-4',
                index % 3 === 0 ? 'aspect-[3/4]' : index % 3 === 1 ? 'aspect-square' : 'aspect-[4/5]',
              )}
            >
              <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              {image.caption && (
                <span className="cri-glass absolute right-3 bottom-3 left-3 truncate rounded-full px-3 py-1 text-center text-xs font-semibold">{image.caption}</span>
              )}
            </button>
          ))}
        </div>
      </Reveal>
      <Lightbox
        images={images}
        currentIndex={openIndex ?? 0}
        isOpen={openIndex !== null}
        onClose={() => setOpenIndex(null)}
        onNavigate={(direction) => setOpenIndex((index) => (index === null ? null : (index + direction + images.length) % images.length))}
      />
    </Section>
  );
}

/** The attire on a frosted panel split in two, and the color reserved for the celebrant as a note. */
export function DressCodeSection({ dressCode }: { dressCode: DressCodeData }) {
  const looks = [
    { label: 'Ellos', value: dressCode.men },
    { label: 'Ellas', value: dressCode.women },
  ].filter((look): look is { label: string; value: string } => Boolean(look.value));

  return (
    <section id="vestimenta" className="cri-frost relative scroll-mt-4 overflow-hidden px-5 py-20 sm:px-8 sm:py-28">
      <Glints />
      <div className="relative mx-auto max-w-5xl">
        <SectionTitle
          eyebrow="Qué ponerte"
          title={dressCode.type}
          description={dressCode.description || 'Tonos fríos, plateados y brillos discretos; y zapatos cómodos para bailar.'}
        />
        <Reveal className="mx-auto grid max-w-3xl gap-5">
          {looks.length > 0 && (
            <div className="cri-glass grid overflow-hidden rounded-(--radius) border border-(--border) sm:grid-cols-2">
              {looks.map((look, index) => (
                <div key={look.label} className={cn('p-6 text-center sm:p-8', index > 0 && 'border-t border-(--border) sm:border-t-0 sm:border-l')}>
                  <p className={EYEBROW}>{look.label}</p>
                  <p className="mt-2 font-tenor text-2xl tracking-wide">{look.value}</p>
                </div>
              ))}
            </div>
          )}
          {dressCode.reservedColor && (
            <p role="note" className="flex gap-3 rounded-(--radius) bg-(--accent) p-4 text-sm leading-relaxed text-(--accent-foreground)">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>
                <span className="font-semibold">Un favor: </span>
                el color{' '}
                {dressCode.reservedColor.hex && (
                  <span className="mx-0.5 inline-block size-3 rounded-full border border-current/30 align-[-1px]" style={{ backgroundColor: dressCode.reservedColor.hex }} />
                )}{' '}
                <strong className="font-semibold">{dressCode.reservedColor.name}</strong> {dressCode.reservedColor.description}
              </span>
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}

interface ClosingSectionProps {
  message: string;
  signature: string;
}

/** The last words under a small chandelier on the winter night, snow still falling. */
export function ClosingSection({ message, signature }: ClosingSectionProps) {
  return (
    <section className="ui-dark relative overflow-hidden px-5 pb-24 text-center sm:px-8">
      <Snowfall />
      <Chandelier className="relative mx-auto w-28" />
      <Reveal className="relative mx-auto mt-6 max-w-2xl">
        <p className="text-[clamp(19px,3vw,23px)] leading-relaxed text-pretty">{message}</p>
        <p className="mt-8 font-tenor text-[clamp(30px,6vw,44px)] tracking-[0.15em] text-(--primary) uppercase">{signature}</p>
      </Reveal>
    </section>
  );
}

interface FooterProps {
  name: string;
  dateLabel: string;
  tagline: string | null;
}

export function Footer({ name, dateLabel, tagline }: FooterProps) {
  const conviteUrl = useConviteUrl();

  return (
    <footer className="ui-dark border-t border-(--border) px-5 pt-14 pb-28 text-center">
      <Snowflake className="mx-auto size-8 text-(--ice)" />
      <p className="mt-5 font-tenor text-2xl tracking-[0.2em] uppercase">{name}</p>
      {dateLabel && <p className="mt-2 text-sm tracking-[0.3em] text-(--muted-foreground) tabular-nums">{dateLabel}</p>}
      {tagline && <p className="mx-auto mt-4 max-w-sm text-sm text-pretty text-(--muted-foreground)">{tagline}</p>}
      <div className="mx-auto mt-10 h-px max-w-xs bg-(--border)" />
      <p className="mt-6 text-xs text-(--muted-foreground)">Hecho con cariño en</p>
      <Link href={conviteUrl} className="mx-auto mt-2 block w-fit">
        <img src={logoHorizontal} alt="Convite" className="h-7 opacity-60 brightness-0 invert" />
      </Link>
    </footer>
  );
}
