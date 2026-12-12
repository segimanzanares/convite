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
import { useScrollReveal } from '../../../hooks/useScrollReveal';
import type { ColorSwatchData, DressCodeData, GalleryImage, ProgramItem, Venue } from '../../../types/wedding';
import { downloadEventCalendar, type CalendarOccasion } from '../../../utils/calendar';
import { LemonBranch, Moon, Sailboat, Tile, TilePattern, Waves } from './MediterraneaArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-italiana font-normal';
/** The small uppercase eyebrow in cobalt. */
export const EYEBROW = 'text-xs font-semibold tracking-[0.3em] text-(--primary) uppercase';

/** The "&" between the names, in Italiana. */
export function Ampersand({ className }: { className?: string }) {
  return <span className={cn('font-italiana font-normal', className)}>&amp;</span>;
}

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
}

/** An eyebrow between two small tiles, an Italiana title and a muted lead, centered. */
export function SectionTitle({ eyebrow, title, description }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      <p className={cn('flex items-center justify-center gap-3', EYEBROW)}>
        <Tile className="size-4 rounded-[3px]" />
        {eyebrow}
        <Tile className="size-4 rounded-[3px]" />
      </p>
      <h2 className="mt-5 font-italiana text-[clamp(36px,6vw,58px)] leading-[1.05] text-balance">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

/** A photo in a frame of azulejos. */
function TileFrame({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-(--radius) p-3 shadow-xl sm:p-4', className)}>
      <TilePattern size={44} />
      <img src={src} alt={alt} loading="lazy" className="relative aspect-[4/5] w-full rounded-[calc(var(--radius)-4px)] object-cover" />
    </div>
  );
}

const DEFAULT_MESSAGE =
  'Nos conocimos un verano y, desde entonces, cada viaje lo hemos hecho juntos. Ahora queremos zarpar hacia la aventura más grande de todas, y no imaginamos ese día sin ti en el muelle.';

/** The couple's words next to their photo framed in azulejos, and the families who bless them. */
export function StorySection({ message, families, photoUrl }: { message: string | null; families: string; photoUrl: string | null }) {
  return (
    <Section id="historia">
      <div className={cn('grid items-center gap-12', photoUrl && 'md:grid-cols-[0.85fr_1.15fr] md:gap-16')}>
        {photoUrl && (
          <Reveal className="mx-auto w-[min(340px,82vw)] -rotate-2">
            <TileFrame src={photoUrl} alt="" />
          </Reveal>
        )}
        <Reveal className={cn(!photoUrl && 'mx-auto max-w-2xl text-center')}>
          <p className={EYEBROW}>Nuestra historia</p>
          <p className="mt-6 font-italiana text-[clamp(26px,3.8vw,38px)] leading-snug text-balance">{message || DEFAULT_MESSAGE}</p>
          {families && (
            <div className={cn('mt-10 border-l-2 border-(--lemon) pl-4', !photoUrl && 'mx-auto w-fit border-l-0 pl-0')}>
              <p className="text-sm font-medium text-(--muted-foreground)">Con la bendición de</p>
              <p className="mt-1 text-lg font-semibold">{families}</p>
            </div>
          )}
        </Reveal>
      </div>
    </Section>
  );
}

interface FamilySectionProps {
  parents: HonorGroup[];
  godparents: HonorGroup[];
}

/** Each family on a card topped with a strip of azulejos, and the godparents as tiles below. */
export function FamilySection({ parents, godparents }: FamilySectionProps) {
  return (
    <Section id="familia" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Nuestras familias"
        title="El puerto del que salimos"
        description="Ellos nos enseñaron a navegar. Hoy, con su bendición, dos familias se vuelven una sola tripulación."
      />
      <Reveal className={cn('mx-auto grid gap-6', parents.length > 1 ? 'max-w-3xl sm:grid-cols-2' : 'max-w-sm')}>
        {parents.map((group, index) => (
          <Card key={`${index}-${group.role}`} className="overflow-hidden text-center">
            <div className="relative h-14">
              <TilePattern size={56} />
            </div>
            <div className="px-6 pt-7 pb-9">
              <p className={EYEBROW}>{group.role}</p>
              <div className="mt-4 grid gap-1.5">
                {group.names.map((name) => (
                  <p key={name} className="font-italiana text-[clamp(24px,3.2vw,30px)] leading-tight text-balance">
                    {name}
                  </p>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </Reveal>

      {godparents.length > 0 && (
        <Reveal className="mx-auto mt-14 max-w-4xl">
          <p className="text-center text-sm font-semibold text-(--muted-foreground)">Y nos acompañan como padrinos</p>
          <ul className={cn('mt-6 grid gap-3', godparents.length > 1 && 'sm:grid-cols-2', godparents.length > 2 && 'lg:grid-cols-3')}>
            {godparents.map((group, index) => (
              <li key={`${index}-${group.role}`} className="flex items-center gap-4 rounded-(--radius) border border-(--border) bg-(--card) p-4">
                <Tile className="size-11 shrink-0 rounded-md" />
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-(--primary) uppercase">{group.role}</p>
                  <p className="mt-0.5 font-medium">{group.names.join(' y ')}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </Section>
  );
}

/** A venue as a postcard: its photo (or map) on one side, a stamp with its emoji and the details on the other. */
function Postcard({ venue, index }: { venue: Venue; index: number }) {
  const media = venue.image ? (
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
  ) : null;

  return (
    <Card className={cn('grid overflow-hidden shadow-lg sm:grid-cols-2', index % 2 ? 'sm:rotate-[0.6deg]' : 'sm:-rotate-[0.6deg]')}>
      {media && <div className="relative aspect-[4/3] bg-(--secondary) sm:aspect-auto">{media}</div>}
      <div className={cn('relative flex flex-col p-6 sm:p-8', !media && 'sm:col-span-2')}>
        <span
          className="absolute top-5 right-5 flex size-14 rotate-6 items-center justify-center border-2 border-dashed border-(--primary)/40 bg-(--secondary) text-2xl"
          aria-hidden="true"
        >
          {venue.icon || '⚓'}
        </span>
        <p className={EYEBROW}>{venue.tag}</p>
        <h3 className="mt-3 pr-16 font-italiana text-[32px] leading-tight">{venue.name}</h3>
        <div className="mt-5 grid gap-2.5 border-t border-dashed border-(--border) pt-5 text-sm">
          {venue.time && (
            <p className="flex items-center gap-2 font-semibold">
              <Clock className="size-4 text-(--primary)" aria-hidden="true" />
              {venue.time}
            </p>
          )}
          {venue.addressLines.length > 0 && (
            <p className="flex gap-2 text-(--muted-foreground)">
              <MapPin className="mt-0.5 size-4 shrink-0 text-(--primary)" aria-hidden="true" />
              <span>
                {venue.addressLines.map((line, lineIndex) => (
                  <span key={`${lineIndex}-${line}`} className="block">
                    {line}
                  </span>
                ))}
              </span>
            </p>
          )}
        </div>
        {venue.directionsUrl && (
          <a
            href={venue.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass('default', 'default', 'mt-auto self-start rounded-full max-sm:mt-6 sm:mt-7')}
          >
            <Navigation aria-hidden="true" />
            Cómo llegar
          </a>
        )}
      </div>
    </Card>
  );
}

/** The venues as postcards, one under the other. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares">
      <SectionTitle eyebrow="Dónde nos vemos" title="Postales de nuestro día" description="Toca «Cómo llegar» y la ruta se abre en tu teléfono." />
      <Reveal className="mx-auto grid max-w-4xl gap-8">
        {venues.map((venue, index) => (
          <Postcard key={`${venue.tag}-${venue.name}`} venue={venue} index={index} />
        ))}
      </Reveal>
    </Section>
  );
}

/** The program as a logbook: each moment on a card whose time sits on an azulejo. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Section id="programa" className="bg-(--secondary)/60">
      <SectionTitle eyebrow="Bitácora" title="La ruta del día" description="Así navegaremos de la ceremonia a la pista de baile." />
      <Reveal className={cn('mx-auto grid max-w-4xl gap-4', items.length > 1 && 'sm:grid-cols-2', items.length > 4 && 'lg:grid-cols-3')}>
        {items.map((item, index) => (
          <Card key={`${item.time}-${item.title}`} className="relative flex flex-col p-5">
            <div className="flex items-center gap-3">
              <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg">
                <Tile className="absolute inset-0 size-full" />
                <span className="relative flex size-9 items-center justify-center rounded-full bg-(--card) text-lg" aria-hidden="true">
                  {item.icon || '⛵'}
                </span>
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-(--muted-foreground) uppercase">Escala {String(index + 1).padStart(2, '0')}</p>
                <p className="font-italiana text-2xl tabular-nums text-(--primary)">{item.time}</p>
              </div>
            </div>
            <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
            {item.description && <p className="mt-1 text-sm leading-relaxed text-(--muted-foreground)">{item.description}</p>}
          </Card>
        ))}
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

/** "Rumbo al gran día": four azulejos flip in once visible, each with a number in its white heart, over the waves. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>(0.3);

  return (
    <section className="med-sky relative overflow-hidden px-5 pt-20 pb-36 sm:px-8 sm:pt-24">
      <LemonBranch className="absolute -top-2 -right-6 w-36 opacity-90 sm:w-48" wait={-2} />
      <Waves className="h-24" />
      <Sailboat className="absolute bottom-10 right-[14%] z-10 w-16 sm:w-20" wait={-1.5} />
      <SectionTitle eyebrow="Cuenta regresiva" title="Rumbo al gran día" />
      <div ref={ref} className={cn('relative mx-auto grid max-w-2xl grid-cols-4 gap-2 sm:gap-4', isVisible && 'is-visible')} role="timer" aria-label="Tiempo que falta para la boda">
        {UNITS.map((label, index) => (
          <div key={label} className="relative aspect-square">
            <Tile flip wait={index * 0.15} className="absolute inset-0 size-full rounded-lg shadow-md" />
            <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-(--card) shadow-sm">
              <span className="font-italiana text-[clamp(22px,5vw,38px)] leading-none tabular-nums">{String(values[index]).padStart(2, '0')}</span>
            </div>
            <span className="absolute inset-x-0 -bottom-7 text-center text-[11px] font-semibold tracking-[0.15em] text-(--muted-foreground) uppercase">{label}</span>
          </div>
        ))}
      </div>
      {venues.length > 0 && calendar.dateTime && (
        <div className="relative mt-16 text-center">
          <button type="button" onClick={() => downloadEventCalendar(calendar, venues)} className={buttonClass('outline', 'lg', 'rounded-full')}>
            <CalendarPlus aria-hidden="true" />
            Guardar la fecha
          </button>
        </div>
      )}
    </section>
  );
}

/** The photos as polaroids pinned at angles that straighten on hover; every photo opens the shared lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const tilts = ['-rotate-3', 'rotate-2', '-rotate-1', 'rotate-3', '-rotate-2', 'rotate-1'];

  return (
    <Section id="galeria">
      <SectionTitle eyebrow="Álbum de viaje" title="Momentos al sol" description="Algunas postales de lo que hemos vivido juntos." />
      <Reveal className="grid grid-cols-2 gap-5 sm:grid-cols-3 sm:gap-8">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
            className={cn(
              'group cursor-zoom-in bg-(--card) p-2.5 pb-3 text-left shadow-lg outline-none transition-transform duration-500 hover:z-10 hover:scale-[1.03] hover:rotate-0 focus-visible:ring-[3px] focus-visible:ring-(--ring)/50 sm:p-3',
              tilts[index % tilts.length],
            )}
          >
            <span className="block aspect-square overflow-hidden bg-(--secondary)">
              <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover" />
            </span>
            <span className="mt-2.5 block min-h-6 truncate text-center font-italiana text-lg">{image.caption}</span>
          </button>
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

interface DressCodeSectionProps {
  dressCode: DressCodeData | null;
  swatches: ColorSwatchData[];
}

/** The attire on a card with a lemon corner, the reserved color as a note and the palette as glazed tiles. */
export function DressCodeSection({ dressCode, swatches }: DressCodeSectionProps) {
  const looks = [
    { label: 'Ellos', value: dressCode?.men },
    { label: 'Ellas', value: dressCode?.women },
  ].filter((look): look is { label: string; value: string } => Boolean(look.value));

  return (
    <Section id="vestimenta" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Qué ponerte"
        title={dressCode?.type ?? 'Código de vestimenta'}
        description={dressCode?.description || 'Telas ligeras, colores frescos y algo cómodo para bailar con brisa de mar.'}
      />
      <Reveal className="mx-auto grid max-w-3xl gap-5">
        {looks.length > 0 && (
          <Card className="relative grid overflow-hidden sm:grid-cols-2">
            {looks.map((look, index) => (
              <div key={look.label} className={cn('p-6 text-center sm:p-8', index > 0 && 'border-t border-(--border) sm:border-t-0 sm:border-l')}>
                <p className={EYEBROW}>{look.label}</p>
                <p className="mt-2 font-italiana text-[28px] leading-tight">{look.value}</p>
              </div>
            ))}
          </Card>
        )}
        {dressCode?.reservedColor && (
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
        {swatches.length > 0 && (
          <div className="mt-4 text-center">
            <p className="text-sm font-semibold text-(--muted-foreground)">Tonos que nos encantaría ver</p>
            <ul className="mt-5 flex flex-wrap justify-center gap-4">
              {swatches.map((swatch) => (
                <li key={`${swatch.hex}-${swatch.label}`} className="flex w-20 flex-col items-center gap-2 text-center text-xs font-medium">
                  <span
                    className="size-16 rounded-lg border-4 border-(--card) shadow-md ring-1 ring-(--border)"
                    style={{ backgroundColor: swatch.hex, backgroundImage: 'linear-gradient(135deg, rgb(255 255 255 / 0.35), transparent 45%)' }}
                    aria-hidden="true"
                  />
                  {swatch.label}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Reveal>
    </Section>
  );
}

interface FooterProps {
  names: [string, string];
  dateLabel: string;
  closingMessage: string | null;
  tagline: string | null;
}

/** The coast at night: the moon and its stars, the closing words and the names, with the sailboat on dark waves. */
export function Footer({ names, dateLabel, closingMessage, tagline }: FooterProps) {
  const conviteUrl = useConviteUrl();

  return (
    <footer className="ui-dark relative overflow-hidden px-5 pt-16 pb-40 text-center">
      <Moon className="mx-auto w-32" />
      <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-pretty">
        {closingMessage || 'Gracias por acompañarnos en este viaje. Nos vemos en la orilla para brindar hasta que salga la luna.'}
      </p>
      <p className="mt-8 font-italiana text-5xl sm:text-6xl">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </p>
      {dateLabel && <p className="mt-3 text-sm tracking-[0.3em] text-(--muted-foreground) tabular-nums">{dateLabel}</p>}
      {tagline && <p className="mx-auto mt-4 max-w-sm text-sm text-pretty text-(--muted-foreground)">{tagline}</p>}
      <div className="mx-auto mt-12 h-px max-w-xs bg-(--border)" />
      <p className="mt-6 text-xs text-(--muted-foreground)">Hecho con cariño en</p>
      <Link href={conviteUrl} className="relative z-20 mx-auto mt-2 block w-fit">
        <img src={logoHorizontal} alt="Convite" className="h-7 opacity-60 brightness-0 invert" />
      </Link>
      <Sailboat className="absolute bottom-10 left-[16%] z-10 w-16" wait={-2} />
      <Waves className="h-24" />
    </footer>
  );
}
