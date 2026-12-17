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
import { Butterfly, FlyingButterflies, Pearl, PearlShell, PearlStrand } from './PerlaArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-gilda font-normal';
/** The small uppercase eyebrow in dusty rose. */
export const EYEBROW = 'text-xs font-semibold tracking-[0.3em] text-(--primary) uppercase';

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
}

/** A strand of pearls, an eyebrow, a Gilda Display title and a muted lead, centered. */
export function SectionTitle({ eyebrow, title, description }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      <PearlStrand className="mx-auto w-28" />
      <p className={cn('mt-3', EYEBROW)}>{eyebrow}</p>
      <h2 className="mt-3 font-gilda text-[clamp(32px,5.5vw,50px)] leading-[1.08] text-balance">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

/** The celebrant's letter with a big script initial, beside her photo with a paper butterfly resting on its corner. */
export function StorySection({ story, monogram }: { story: XvStory; monogram: string }) {
  return (
    <Section id="historia">
      <SectionTitle eyebrow={story.eyebrow} title={story.title} />
      <div className="grid items-center gap-12 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
        <Reveal className="relative mx-auto w-[min(300px,74vw)]">
          <div className="aspect-[4/5] overflow-hidden rounded-(--radius) bg-(--secondary) shadow-lg">
            {story.photo ? (
              <img
                src={story.photo.src}
                alt={story.photo.alt}
                loading="lazy"
                className="size-full object-cover"
                style={story.photo.position ? { objectPosition: story.photo.position } : undefined}
              />
            ) : (
              <span className="flex size-full items-center justify-center font-gilda text-6xl text-(--primary)">{monogram}</span>
            )}
          </div>
          <Butterfly className="absolute -top-5 -left-5 w-16 -rotate-12" />
        </Reveal>
        <Reveal>
          <p className="font-gilda text-[clamp(26px,4vw,34px)] leading-tight text-(--primary)">{story.opening}</p>
          <div className="mt-5 grid gap-4 text-[17px] leading-relaxed text-(--muted-foreground) [&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mr-2 [&>p:first-child]:first-letter:font-script [&>p:first-child]:first-letter:text-7xl [&>p:first-child]:first-letter:leading-[0.85] [&>p:first-child]:first-letter:text-(--primary)">
            {story.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-pretty">
                {paragraph}
              </p>
            ))}
          </div>
          {story.signature && <p className="mt-6 font-script text-4xl text-(--primary)">{story.signature}</p>}
        </Reveal>
      </div>
    </Section>
  );
}

interface HonorSectionProps {
  parents: HonorGroup;
  godparents: HonorGroup[];
  /** Shows the godparents like the parents (role as an eyebrow, names in Gilda Display at their size) instead of a list. */
  godparentsLikeParents?: boolean;
}

/** The parents on a card, and the godparents below them in a list with pearl bullets or, with godparentsLikeParents, set like the parents. */
export function HonorSection({ parents, godparents, godparentsLikeParents = false }: HonorSectionProps) {
  return (
    <Section id="familia" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Con la bendición de Dios"
        title="Y de quienes me vieron brillar"
        description="Mis papás me cuidaron capa tras capa, como se forma una perla. Hoy celebro con ellos lo que soy."
      />
      <Reveal className="mx-auto max-w-2xl">
        <Card className="px-6 pt-10 pb-12 text-center sm:px-12">
          <HonorNames group={parents} />
          {godparents.length > 0 && godparentsLikeParents && (
            <div className={cn('mt-10 grid gap-x-8 gap-y-10 border-t border-(--border) pt-10', godparents.length > 1 && 'sm:grid-cols-2')}>
              {godparents.map((group, index) => (
                <HonorNames key={`${index}-${group.role}`} group={group} />
              ))}
            </div>
          )}
          {godparents.length > 0 && !godparentsLikeParents && (
            <dl className={cn('mt-10 grid gap-5 border-t border-(--border) pt-8 text-left', godparents.length > 1 && 'sm:grid-cols-2')}>
              {godparents.map((group, index) => (
                <div key={`${index}-${group.role}`} className="flex gap-3">
                  <Pearl className="mt-0.5 w-6 shrink-0" wait={index * 0.15} />
                  <div>
                    <dt className="text-[11px] font-semibold tracking-[0.2em] text-(--primary) uppercase">{group.role}</dt>
                    <dd className="mt-1 font-semibold">{group.names.join(' y ')}</dd>
                  </div>
                </div>
              ))}
            </dl>
          )}
        </Card>
      </Reveal>
    </Section>
  );
}

/** A group in the parents' look: its role as an eyebrow over its names in Gilda Display. */
function HonorNames({ group }: { group: HonorGroup }) {
  return (
    <div>
      <p className={EYEBROW}>{group.role}</p>
      <div className="mt-5 grid gap-2">
        {group.names.map((name) => (
          <p key={name} className="font-gilda text-[clamp(24px,4vw,32px)] leading-tight">
            {name}
          </p>
        ))}
      </div>
    </div>
  );
}

/** The venues as cards: the photo (or the map) on top, the time on a dusty rose ribbon and the details below. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares">
      <SectionTitle eyebrow="Dónde celebraremos" title="Te espero aquí" description="Toca «Cómo llegar» y la ruta se abre en tu teléfono." />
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
              {venue.time && (
                <span className="absolute -bottom-4 left-6 inline-flex items-center gap-2 rounded-full bg-(--primary) px-4 py-2 text-sm font-semibold text-(--primary-foreground) shadow-md">
                  <Clock className="size-4" aria-hidden="true" />
                  {venue.time}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col px-6 pt-9 pb-6">
              <p className={EYEBROW}>
                {venue.icon && <span aria-hidden="true">{venue.icon} </span>}
                {venue.tag}
              </p>
              <h3 className="mt-2 font-gilda text-[26px] leading-tight">{venue.name}</h3>
              {venue.addressLines.length > 0 && (
                <p className="mt-3 flex gap-2 text-sm text-(--muted-foreground)">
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
                  className={buttonClass('outline', 'default', 'mt-auto self-start rounded-full max-sm:mt-5 sm:mt-6')}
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

/** The program as a string of pearls, one popping in at each moment, the time in Gilda Display beside it. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Section id="programa" className="bg-(--muted)">
      <SectionTitle eyebrow="El programa" title="Así será mi noche" description="Un momento tras otro, para que no te pierdas ninguno." />
      <Reveal className="mx-auto max-w-2xl">
        <ol className="relative grid gap-6 before:absolute before:top-4 before:bottom-4 before:left-[27px] before:w-px before:bg-(--gold)">
          {items.map((item, index) => (
            <li key={`${item.time}-${item.title}`} className="relative grid grid-cols-[56px_1fr] items-start gap-4">
              <Pearl className="relative mx-auto mt-1 w-9" wait={index * 0.12} />
              <div className="pt-2">
                <p className="font-gilda text-2xl text-(--primary) tabular-nums">{item.time}</p>
                <h3 className="mt-0.5 flex items-center gap-2 text-lg font-semibold">
                  {item.icon && <span aria-hidden="true">{item.icon}</span>}
                  {item.title}
                </h3>
                {item.description && <p className="mt-1 text-sm leading-relaxed text-(--muted-foreground)">{item.description}</p>}
              </div>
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

/** A mauve band: an open shell whose pearl shimmers beside the countdown. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <section className="ui-dark relative overflow-hidden px-5 py-20 sm:px-8 sm:py-24">
      <Reveal className="relative mx-auto flex max-w-4xl flex-col items-center gap-10 md:flex-row md:gap-16">
        <PearlShell className="w-40 shrink-0 sm:w-48" />
        <div className="text-center md:text-left">
          <p className="text-xs font-semibold tracking-[0.35em] text-(--primary) uppercase">Cuenta regresiva</p>
          <p className="mt-3 font-gilda text-[clamp(30px,5vw,46px)] leading-tight">Cada día brilla más</p>
          <div className="mt-8 grid grid-cols-4 gap-3 sm:gap-6" role="timer" aria-label="Tiempo que falta para mis XV años">
            {UNITS.map((label, index) => (
              <div key={label}>
                <p className="font-gilda text-[clamp(36px,7vw,60px)] leading-none tabular-nums">{String(values[index]).padStart(2, '0')}</p>
                <p className="mt-2 text-[10px] font-semibold tracking-[0.2em] text-(--muted-foreground) uppercase sm:text-xs">{label}</p>
              </div>
            ))}
          </div>
          {venues.length > 0 && calendar.dateTime && (
            <button
              type="button"
              onClick={() => downloadEventCalendar(calendar, venues)}
              className={buttonClass('outline', 'lg', 'mt-8 rounded-full border-(--border) bg-transparent text-(--foreground) hover:bg-(--accent)')}
            >
              <CalendarPlus aria-hidden="true" />
              Guardar la fecha
            </button>
          )}
        </div>
      </Reveal>
    </section>
  );
}

/** The photos in frames with a fine white inner line; every photo opens the shared lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Section id="galeria">
      <SectionTitle eyebrow="Mis recuerdos" title="Quince años en fotos" description="Algunos de los momentos que me trajeron hasta aquí." />
      <Reveal className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {images.map((image, index) => (
          <figure key={image.src} className="m-0">
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
              className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-(--radius) bg-(--secondary) shadow-md outline-none focus-visible:ring-[3px] focus-visible:ring-(--ring)/50"
            >
              <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="pointer-events-none absolute inset-2.5 rounded-[calc(var(--radius)-6px)] border border-white/70" aria-hidden="true" />
            </button>
            {image.caption && <figcaption className="mt-2.5 text-center text-sm font-semibold text-(--muted-foreground)">{image.caption}</figcaption>}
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
        description={dressCode.description || 'Una noche elegante: tu mejor atuendo y zapatos cómodos para bailar.'}
      />
      <Reveal className="mx-auto grid max-w-3xl gap-5">
        {looks.length > 0 && (
          <div className={cn('grid gap-4', looks.length > 1 && 'sm:grid-cols-2')}>
            {looks.map((look) => (
              <Card key={look.label} className="p-6 text-center">
                <p className={EYEBROW}>{look.label}</p>
                <p className="mt-2 font-gilda text-2xl">{look.value}</p>
              </Card>
            ))}
          </div>
        )}
        {dressCode.reservedColor && (
          <p role="note" className="flex gap-3 rounded-(--radius) bg-(--secondary) p-4 text-sm leading-relaxed text-(--secondary-foreground)">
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
    </Section>
  );
}

interface ClosingSectionProps {
  message: string;
  signature: string;
}

/** The last words on mauve, paper butterflies still fluttering up. */
export function ClosingSection({ message, signature }: ClosingSectionProps) {
  return (
    <section className="ui-dark relative overflow-hidden px-5 py-24 text-center sm:px-8 sm:py-28">
      <FlyingButterflies />
      <Reveal className="relative mx-auto max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.35em] text-(--primary) uppercase">Gracias por brillar conmigo</p>
        <p className="mt-6 text-[clamp(19px,3vw,23px)] leading-relaxed text-pretty">{message}</p>
        <p className="mt-8 font-script text-[clamp(52px,10vw,80px)] leading-none text-(--primary)">{signature}</p>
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
      <PearlStrand className="mx-auto w-28" />
      <p className="mt-4 font-gilda text-3xl">{name}</p>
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
