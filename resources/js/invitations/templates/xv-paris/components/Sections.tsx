import { useState, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { CalendarPlus, MapPin, Navigation, TriangleAlert } from 'lucide-react';
import logoHorizontal from '../../../assets/images/logo-horizontal.webp';
import { Lightbox } from '../../../components/gallery/Lightbox';
import type { HonorGroup } from '../../../components/xv/HonorSection';
import { Reveal } from '../../../components/shared/Reveal';
import { Card, Section } from '../../../components/ui/primitives';
import { buttonClass, cn } from '../../../components/ui/styles';
import { useConviteUrl } from '../../../hooks/useConviteUrl';
import { useCountdown } from '../../../hooks/useCountdown';
import { useScrollReveal } from '../../../hooks/useScrollReveal';
import type { XvStory } from '../../../types/invitation';
import type { DressCodeData, GalleryImage, ProgramItem, Venue } from '../../../types/wedding';
import { downloadEventCalendar, type CalendarOccasion } from '../../../utils/calendar';
import { Awning, Balloon, EiffelTower, Macaron } from './ParisArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-prata font-normal';
/** The small uppercase eyebrow in pink. */
export const EYEBROW = 'text-xs font-bold tracking-[0.3em] text-(--primary) uppercase';

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
}

/** A script eyebrow in Parisienne, a Prata title and a muted lead, centered. */
export function SectionTitle({ eyebrow, title, description }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      <p className="font-parisienne text-[clamp(28px,4vw,36px)] leading-none text-(--primary)">{eyebrow}</p>
      <h2 className="mt-3 font-prata text-[clamp(30px,5vw,46px)] leading-[1.1] text-balance">{title}</h2>
      <span className="mx-auto mt-5 block h-0.5 w-12 rounded-full bg-(--primary)" aria-hidden="true" />
      {description && <p className="mt-5 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

/** The celebrant's letter on cream paper with a striped edge, her photo pinned to its corner. */
export function StorySection({ story, monogram }: { story: XvStory; monogram: string }) {
  return (
    <Section id="historia">
      <SectionTitle eyebrow={story.eyebrow} title={story.title} />
      <Reveal className="relative mx-auto max-w-3xl">
        <div className="overflow-hidden rounded-(--radius) bg-(--cream) shadow-xl ring-1 ring-(--border)">
          <Awning />
          <div className="grid gap-8 p-6 pt-4 sm:grid-cols-[1fr_200px] sm:p-10 sm:pt-6">
            <div>
              <p className="font-parisienne text-4xl leading-tight text-(--primary)">{story.opening}</p>
              <div className="mt-4 grid gap-4 text-[17px] leading-relaxed text-(--foreground-soft)">
                {story.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-pretty">
                    {paragraph}
                  </p>
                ))}
              </div>
              {story.signature && <p className="mt-6 font-parisienne text-4xl">{story.signature}</p>}
            </div>
            <div className="mx-auto w-48 rotate-3 bg-(--card) p-2.5 pb-8 shadow-md sm:mt-4">
              <div className="aspect-square overflow-hidden bg-(--secondary)">
                {story.photo ? (
                  <img
                    src={story.photo.src}
                    alt={story.photo.alt}
                    loading="lazy"
                    className="size-full object-cover"
                    style={story.photo.position ? { objectPosition: story.photo.position } : undefined}
                  />
                ) : (
                  <span className="flex size-full items-center justify-center font-prata text-5xl text-(--primary)">{monogram}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

/** The parents on a card under a striped awning, and the godparents as pink tags below. */
export function HonorSection({ parents, godparents }: { parents: HonorGroup; godparents: HonorGroup[] }) {
  return (
    <Section id="familia" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Avec amour"
        title="Con la bendición de Dios y de mis papás"
        description="Gracias por enseñarme a soñar en grande. Esta noche es también suya."
      />
      <Reveal className="mx-auto max-w-2xl">
        <Card className="overflow-hidden text-center">
          <Awning />
          <div className="px-6 pt-6 pb-10 sm:px-12">
            <p className={EYEBROW}>{parents.role}</p>
            <div className="mt-5 grid gap-2">
              {parents.names.map((name) => (
                <p key={name} className="font-prata text-[clamp(22px,3.6vw,30px)] leading-tight">
                  {name}
                </p>
              ))}
            </div>
          </div>
        </Card>
      </Reveal>
      {godparents.length > 0 && (
        <Reveal className="mx-auto mt-10 max-w-4xl">
          <p className="text-center font-parisienne text-3xl text-(--primary)">Mis padrinos</p>
          <ul className="mt-5 flex flex-wrap justify-center gap-3">
            {godparents.map((group, index) => (
              <li key={`${index}-${group.role}`} className="rounded-full bg-(--card) px-6 py-3 text-center shadow-sm ring-1 ring-(--border)">
                <span className="block text-[11px] font-bold tracking-[0.2em] text-(--primary) uppercase">{group.role}</span>
                <span className="mt-0.5 block font-semibold">{group.names.join(' y ')}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </Section>
  );
}

/** The venues as café cards: a striped awning over the photo (or the map), then the details. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares">
      <SectionTitle eyebrow="Rendez-vous" title="Dónde celebraremos" description="Toca «Cómo llegar» y la ruta se abre en tu teléfono." />
      <Reveal className={cn('mx-auto grid gap-6', venues.length > 1 ? 'max-w-4xl sm:grid-cols-2' : 'max-w-md')}>
        {venues.map((venue) => (
          <Card key={`${venue.tag}-${venue.name}`} className="flex flex-col overflow-hidden">
            <Awning />
            <div className="relative mx-4 mt-2 aspect-[16/10] overflow-hidden rounded-[calc(var(--radius)-6px)] bg-(--secondary)">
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
            <div className="flex flex-1 flex-col px-6 pt-5 pb-6">
              <p className={EYEBROW}>
                {venue.icon && <span aria-hidden="true">{venue.icon} </span>}
                {venue.tag}
              </p>
              <h3 className="mt-2 font-prata text-2xl leading-tight">{venue.name}</h3>
              {venue.time && <p className="mt-1 font-parisienne text-3xl text-(--primary)">{venue.time}</p>}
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
                  className={buttonClass('default', 'default', 'mt-auto self-start rounded-full max-sm:mt-5 sm:mt-6')}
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

/** The program as a metro line: a thick pink line with a station for each moment. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Section id="programa" className="bg-(--muted)">
      <SectionTitle eyebrow="L'itinéraire" title="La ruta de mi noche" description="Cada estación, un momento que no te puedes perder." />
      <Reveal className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-full bg-(--primary) text-sm font-extrabold text-(--primary-foreground)">XV</span>
          <span className="text-xs font-bold tracking-[0.25em] text-(--muted-foreground) uppercase">Ligne de la fête</span>
        </div>
        <ol className="relative grid gap-7 before:absolute before:top-3 before:bottom-3 before:left-[14px] before:w-2 before:rounded-full before:bg-(--primary)">
          {items.map((item) => (
            <li key={`${item.time}-${item.title}`} className="relative grid grid-cols-[36px_1fr] gap-4">
              <span className="relative mt-1 size-9 rounded-full border-[5px] border-(--ink) bg-(--card)" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold tracking-wider text-(--primary) tabular-nums">{item.time}</p>
                <h3 className="mt-0.5 flex items-center gap-2 font-prata text-xl">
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

/** Paris by night: the tower sparkles behind four macarons that bounce in, each over its number. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>(0.3);

  return (
    <section className="ui-dark relative overflow-hidden px-5 py-20 text-center sm:px-8 sm:py-24">
      <EiffelTower className="absolute bottom-0 left-1/2 h-[90%] -translate-x-1/2 opacity-30" />
      <div className="relative mx-auto max-w-3xl">
        <p className="font-parisienne text-4xl text-(--primary)">Bientôt</p>
        <p className="mt-2 font-prata text-[clamp(30px,5vw,46px)]">La cuenta regresiva</p>
        <div ref={ref} className={cn('mt-10 grid grid-cols-4 gap-3 sm:gap-6', isVisible && 'is-visible')} role="timer" aria-label="Tiempo que falta para mis XV años">
          {UNITS.map((label, index) => (
            <div key={label}>
              <Macaron index={index} className="mx-auto max-w-24" />
              <p className="mt-3 font-prata text-[clamp(30px,6vw,48px)] leading-none tabular-nums">{String(values[index]).padStart(2, '0')}</p>
              <p className="mt-2 text-[10px] font-bold tracking-[0.2em] text-(--muted-foreground) uppercase sm:text-xs">{label}</p>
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
      </div>
    </section>
  );
}

/** The photos as photo-booth strips of three, tilted a little; every photo opens the shared lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const strips = Array.from({ length: Math.ceil(images.length / 3) }, (_, index) => images.slice(index * 3, index * 3 + 3));

  return (
    <Section id="galeria">
      <SectionTitle eyebrow="Souvenirs" title="Quince años en fotos" description="Algunos de los momentos que me trajeron hasta aquí." />
      <Reveal className="flex flex-wrap justify-center gap-6 sm:gap-10">
        {strips.map((strip, stripIndex) => (
          <div key={strip[0].src} className={cn('w-[min(200px,42vw)] bg-(--card) p-2.5 pb-4 shadow-xl ring-1 ring-(--border)', stripIndex % 2 ? 'rotate-2' : '-rotate-2')}>
            <div className="grid gap-2.5">
              {strip.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setOpenIndex(stripIndex * 3 + index)}
                  aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${stripIndex * 3 + index + 1}`}`}
                  className="group block aspect-[4/3] cursor-zoom-in overflow-hidden bg-(--secondary) outline-none focus-visible:ring-[3px] focus-visible:ring-(--ring)/50"
                >
                  <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </button>
              ))}
            </div>
            <p className="mt-3 truncate text-center font-parisienne text-xl text-(--primary)">{strip.map((image) => image.caption).filter(Boolean)[0] ?? ''}</p>
          </div>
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
        eyebrow="Le dress code"
        title={dressCode.type}
        description={dressCode.description || 'Elegante como una noche en París, y con zapatos cómodos para bailar.'}
      />
      <Reveal className="mx-auto grid max-w-3xl gap-5">
        {looks.length > 0 && (
          <div className={cn('grid gap-4', looks.length > 1 && 'sm:grid-cols-2')}>
            {looks.map((look) => (
              <Card key={look.label} className="p-6 text-center">
                <p className={EYEBROW}>{look.label}</p>
                <p className="mt-2 font-prata text-2xl">{look.value}</p>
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

/** "À bientôt": the last words by night, with balloons rising. */
export function ClosingSection({ message, signature }: ClosingSectionProps) {
  return (
    <section className="ui-dark relative overflow-hidden px-5 py-24 text-center sm:px-8 sm:py-28">
      <Balloon className="absolute top-10 left-[8%] w-12 sm:w-16" />
      <Balloon className="absolute right-[10%] bottom-10 w-10 sm:w-14" color={1} wait={-2.5} />
      <Reveal className="relative mx-auto max-w-2xl">
        <p className="font-parisienne text-5xl text-(--primary)">À bientôt</p>
        <p className="mt-6 text-[clamp(19px,3vw,23px)] leading-relaxed text-pretty">{message}</p>
        <p className="mt-8 font-parisienne text-[clamp(52px,10vw,80px)] leading-none">{signature}</p>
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
      <EiffelTower className="mx-auto h-28" />
      <p className="mt-5 font-prata text-2xl tracking-[0.15em] uppercase">{name}</p>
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
