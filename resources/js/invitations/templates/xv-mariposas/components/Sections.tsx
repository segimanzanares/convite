import { useState, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { CalendarPlus, Clock, MapPin, Navigation, Shirt, TriangleAlert } from 'lucide-react';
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
import { Butterfly, FlyingButterflies, Flower, Meadow } from './MariposasArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-marcellus font-normal';
/** The small uppercase eyebrow in orchid. */
export const EYEBROW = 'text-xs font-bold tracking-[0.3em] text-(--primary) uppercase';

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
}

/** A small butterfly, an eyebrow, a Marcellus title and a muted lead, centered. */
export function SectionTitle({ eyebrow, title, description }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      <div className="mar-perched mx-auto w-10">
        <Butterfly color="var(--wing-a)" />
      </div>
      <p className={cn('mt-3', EYEBROW)}>{eyebrow}</p>
      <h2 className="mt-3 font-marcellus text-[clamp(32px,5.5vw,50px)] leading-[1.1] text-balance">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

/** The celebrant's letter beside her photo in an oval, with a flower blooming at its foot. */
export function StorySection({ story, monogram }: { story: XvStory; monogram: string }) {
  return (
    <Section id="historia">
      <SectionTitle eyebrow={story.eyebrow} title={story.title} />
      <div className="grid items-center gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <Reveal className="relative mx-auto w-[min(280px,70vw)]">
          <div className="aspect-[3/4] overflow-hidden rounded-[50%] bg-(--secondary) shadow-lg">
            {story.photo ? (
              <img
                src={story.photo.src}
                alt={story.photo.alt}
                loading="lazy"
                className="size-full object-cover"
                style={story.photo.position ? { objectPosition: story.photo.position } : undefined}
              />
            ) : (
              <span className="flex size-full items-center justify-center font-marcellus text-6xl text-(--primary)">{monogram}</span>
            )}
          </div>
          <Flower className="absolute -bottom-6 -left-4 w-14" color="var(--wing-b)" stem={50} />
          <Flower className="absolute -right-2 -bottom-4 w-11" stem={30} wait={0.3} />
        </Reveal>
        <Reveal>
          <p className="font-pinyon text-[clamp(36px,5vw,48px)] leading-tight text-(--primary)">{story.opening}</p>
          <div className="mt-5 grid gap-4 text-[17px] leading-relaxed text-(--muted-foreground)">
            {story.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-pretty">
                {paragraph}
              </p>
            ))}
          </div>
          {story.signature && <p className="mt-6 font-pinyon text-4xl">{story.signature}</p>}
        </Reveal>
      </div>
    </Section>
  );
}

/** The parents on a card with two butterflies, and the godparents as soft pills below. */
export function HonorSection({ parents, godparents }: { parents: HonorGroup; godparents: HonorGroup[] }) {
  return (
    <Section id="familia" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Con la bendición de Dios"
        title="Y el amor de quienes me dieron alas"
        description="Gracias a ellos aprendí a volar. Hoy celebro con orgullo todo lo que me han dado."
      />
      <Reveal className="mx-auto max-w-2xl">
        <Card className="relative overflow-hidden px-6 py-12 text-center sm:px-12">
          <div className="mar-perched absolute top-5 left-5 w-12 -rotate-12">
            <Butterfly color="var(--wing-c)" wait={-1} />
          </div>
          <div className="mar-perched absolute right-5 bottom-5 w-10 rotate-12">
            <Butterfly color="var(--wing-b)" wait={-2.4} />
          </div>
          <p className={EYEBROW}>{parents.role}</p>
          <div className="mt-5 grid gap-2">
            {parents.names.map((name) => (
              <p key={name} className="font-marcellus text-[clamp(24px,4vw,32px)] leading-tight">
                {name}
              </p>
            ))}
          </div>
        </Card>
      </Reveal>
      {godparents.length > 0 && (
        <Reveal className="mx-auto mt-10 max-w-4xl">
          <p className="text-center text-sm font-bold text-(--muted-foreground)">Mis padrinos</p>
          <ul className="mt-5 flex flex-wrap justify-center gap-3">
            {godparents.map((group, index) => (
              <li key={`${index}-${group.role}`} className="rounded-(--radius) bg-(--card) px-6 py-4 text-center shadow-sm ring-1 ring-(--border)">
                <p className="text-[11px] font-bold tracking-[0.2em] text-(--primary) uppercase">{group.role}</p>
                <p className="mt-1 font-semibold">{group.names.join(' y ')}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </Section>
  );
}

/** The venues as cards with a rounded photo (or the map) and the details below. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares">
      <SectionTitle eyebrow="Dónde celebraremos" title="Te espero aquí" description="Toca «Cómo llegar» y la ruta se abre en tu teléfono." />
      <Reveal className={cn('mx-auto grid gap-6', venues.length > 1 ? 'max-w-4xl sm:grid-cols-2' : 'max-w-md')}>
        {venues.map((venue) => (
          <Card key={`${venue.tag}-${venue.name}`} className="flex flex-col overflow-hidden p-3">
            <div className="relative aspect-[16/11] overflow-hidden rounded-[calc(var(--radius)-6px)] bg-(--secondary)">
              {venue.image ? (
                <img src={venue.image} alt={venue.imageAlt ?? venue.name} loading="lazy" className="size-full object-cover" />
              ) : venue.mapEmbedUrl ? (
                <iframe
                  src={venue.mapEmbedUrl}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  title={venue.mapTitle}
                  className="size-full border-0"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-6xl" aria-hidden="true">
                  {venue.icon || '🦋'}
                </span>
              )}
              <span className="absolute top-3 left-3 rounded-full bg-(--card)/90 px-3 py-1 text-xs font-bold text-(--primary) backdrop-blur-sm">
                {venue.icon && <span aria-hidden="true">{venue.icon} </span>}
                {venue.tag}
              </span>
            </div>
            <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
              <h3 className="font-marcellus text-[26px] leading-tight">{venue.name}</h3>
              {venue.time && (
                <p className="mt-3 flex items-center gap-2 text-sm font-bold">
                  <Clock className="size-4 text-(--primary)" aria-hidden="true" />
                  {venue.time}
                </p>
              )}
              {venue.addressLines.length > 0 && (
                <p className="mt-2 flex gap-2 text-sm text-(--muted-foreground)">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-(--primary)" aria-hidden="true" />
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
                  className={buttonClass('secondary', 'default', 'mt-auto self-start rounded-full max-sm:mt-5 sm:mt-6')}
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

/** The program along a dotted flight path: each moment in a bubble of alternating tones, its card beside it. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Section id="programa" className="bg-(--muted)">
      <SectionTitle eyebrow="El programa" title="Así será mi noche" description="Un momento tras otro, para que no te pierdas ninguno." />
      <Reveal>
        <ol className="relative mx-auto grid max-w-2xl gap-4 before:absolute before:top-6 before:bottom-6 before:left-6 before:border-l-2 before:border-dotted before:border-(--wing-a) sm:before:left-7">
          {items.map((item, index) => (
            <li key={`${item.time}-${item.title}`} className="relative flex gap-4 sm:gap-5">
              <span
                className={cn(
                  'relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full text-2xl ring-4 ring-(--muted) sm:size-14',
                  index % 2 ? 'bg-(--accent)' : 'bg-(--secondary)',
                )}
                aria-hidden="true"
              >
                {item.icon || '🦋'}
              </span>
              <Card className="flex-1 p-5">
                <p className="text-sm font-bold text-(--primary) tabular-nums">{item.time}</p>
                <h3 className="mt-1 font-marcellus text-xl">{item.title}</h3>
                {item.description && <p className="mt-1 text-sm leading-relaxed text-(--muted-foreground)">{item.description}</p>}
              </Card>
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

/** "Ya casi abro mis alas": butterflies flutter over the countdown and flowers bloom below it. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <section className="mar-sky relative overflow-hidden px-5 pt-20 pb-40 text-center sm:px-8">
      <FlyingButterflies count={3} />
      <Meadow className="h-32" />
      <Reveal className="relative mx-auto max-w-3xl">
        <p className={EYEBROW}>Cuenta regresiva</p>
        <p className="mt-3 font-marcellus text-[clamp(32px,5vw,48px)]">Ya casi abro mis alas</p>
        <div className="mt-10 grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-label="Tiempo que falta para mis XV años">
          {UNITS.map((label, index) => (
            <div key={label} className="rounded-(--radius) bg-(--card)/80 py-5 shadow-sm ring-1 ring-(--border) backdrop-blur-sm">
              <p className="font-marcellus text-[clamp(30px,6vw,52px)] leading-none tabular-nums">{String(values[index]).padStart(2, '0')}</p>
              <p className="mt-2 text-[10px] font-bold tracking-[0.18em] text-(--muted-foreground) uppercase sm:text-xs">{label}</p>
            </div>
          ))}
        </div>
        {venues.length > 0 && calendar.dateTime && (
          <button type="button" onClick={() => downloadEventCalendar(calendar, venues)} className={buttonClass('outline', 'lg', 'mt-8 rounded-full')}>
            <CalendarPlus aria-hidden="true" />
            Guardar la fecha
          </button>
        )}
      </Reveal>
    </section>
  );
}

/** The photos in ovals and rounded tiles that alternate; every photo opens the shared lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Section id="galeria">
      <SectionTitle eyebrow="Mis recuerdos" title="Quince años en fotos" description="Algunos de los momentos que me trajeron hasta aquí." />
      <Reveal className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {images.map((image, index) => (
          <figure key={image.src} className={cn('m-0', index % 2 === 1 && 'mt-8')}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
              className={cn(
                'group block aspect-[3/4] w-full cursor-zoom-in overflow-hidden bg-(--secondary) shadow-md outline-none focus-visible:ring-[3px] focus-visible:ring-(--ring)/50',
                index % 3 === 1 ? 'rounded-[50%]' : 'rounded-(--radius)',
              )}
            >
              <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </button>
            {image.caption && <figcaption className="mt-3 text-center font-pinyon text-2xl text-(--primary)">{image.caption}</figcaption>}
          </figure>
        ))}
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

/** The attire on two cards, and the color reserved for the celebrant as a note. */
export function DressCodeSection({ dressCode }: { dressCode: DressCodeData }) {
  const looks = [
    { label: 'Ellos', value: dressCode.men },
    { label: 'Ellas', value: dressCode.women },
  ].filter((look): look is { label: string; value: string } => Boolean(look.value));

  return (
    <Section id="vestimenta" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Qué ponerte"
        title={dressCode.type}
        description={dressCode.description || 'Ven tan bonito como una tarde de primavera, y con zapatos cómodos para bailar.'}
      />
      <Reveal className="mx-auto grid max-w-3xl gap-5">
        {looks.length > 0 && (
          <div className={cn('grid gap-4', looks.length > 1 && 'sm:grid-cols-2')}>
            {looks.map((look, index) => (
              <Card key={look.label} className="flex items-center gap-4 p-5">
                <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-full', index ? 'bg-(--accent) text-(--accent-foreground)' : 'bg-(--secondary) text-(--secondary-foreground)')}>
                  <Shirt className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-[0.2em] text-(--muted-foreground) uppercase">{look.label}</p>
                  <p className="mt-0.5 font-marcellus text-xl">{look.value}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
        {dressCode.reservedColor && (
          <p role="note" className="flex gap-3 rounded-(--radius) bg-(--secondary) p-4 text-sm leading-relaxed text-(--secondary-foreground)">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="font-bold">Un favor: </span>
              el color{' '}
              {dressCode.reservedColor.hex && (
                <span className="mx-0.5 inline-block size-3 rounded-full border border-current/30 align-[-1px]" style={{ backgroundColor: dressCode.reservedColor.hex }} />
              )}{' '}
              <strong className="font-bold">{dressCode.reservedColor.name}</strong> {dressCode.reservedColor.description}
            </span>
          </p>
        )}
      </Reveal>
    </Section>
  );
}

interface ClosingSectionProps {
  message: string;
  signature: string;
}

/** The last words over a plum dusk, with butterflies still fluttering. */
export function ClosingSection({ message, signature }: ClosingSectionProps) {
  return (
    <section className="ui-dark relative overflow-hidden px-5 py-24 text-center sm:px-8 sm:py-28">
      <FlyingButterflies count={3} />
      <Reveal className="relative mx-auto max-w-2xl">
        <p className="text-xs font-bold tracking-[0.35em] text-(--primary) uppercase">Gracias por volar conmigo</p>
        <p className="mt-6 text-[clamp(19px,3vw,23px)] leading-relaxed text-pretty">{message}</p>
        <p className="mt-6 font-pinyon text-[clamp(48px,9vw,72px)] leading-tight text-(--primary)">{signature}</p>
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
      <div className="mar-perched mx-auto w-14">
        <Butterfly color="var(--wing-b)" />
      </div>
      <p className="mt-5 font-marcellus text-2xl tracking-[0.15em] uppercase">{name}</p>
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
