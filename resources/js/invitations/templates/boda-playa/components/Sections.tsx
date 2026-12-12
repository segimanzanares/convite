import { useRef, useState, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { CalendarPlus, ChevronLeft, ChevronRight, Footprints, MapPin, Navigation, TriangleAlert } from 'lucide-react';
import logoHorizontal from '../../../assets/images/logo-horizontal.webp';
import { Lightbox } from '../../../components/gallery/Lightbox';
import type { HonorGroup } from '../../../components/xv/HonorSection';
import { Reveal } from '../../../components/shared/Reveal';
import { Card, Section } from '../../../components/ui/primitives';
import { buttonClass, cn } from '../../../components/ui/styles';
import { useConviteUrl } from '../../../hooks/useConviteUrl';
import { useCountdown } from '../../../hooks/useCountdown';
import type { ColorSwatchData, DressCodeData, GalleryImage, ProgramItem, Venue } from '../../../types/wedding';
import { downloadEventCalendar, type CalendarOccasion } from '../../../utils/calendar';
import { Bubbles, NightBeach, Palm, Sea, Shell, Starfish, WaveEdge } from './PlayaArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-dm-serif font-normal';
/** The small uppercase eyebrow in turquoise. */
export const EYEBROW = 'text-xs font-extrabold tracking-[0.3em] text-(--primary) uppercase';

/** The "&" between the names, in Satisfy. */
export function Ampersand({ className }: { className?: string }) {
  return <span className={cn('font-satisfy font-normal', className)}>&amp;</span>;
}

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  centered?: boolean;
}

/** A starfish and an eyebrow, a DM Serif title and a muted lead; centered or on the left. */
export function SectionTitle({ eyebrow, title, description, centered = true }: SectionTitleProps) {
  return (
    <Reveal className={cn('mb-12 max-w-2xl sm:mb-16', centered && 'mx-auto text-center')}>
      <p className={cn('flex items-center gap-2', centered && 'justify-center', EYEBROW)}>
        <Starfish className="size-5" />
        {eyebrow}
      </p>
      <h2 className="mt-4 font-dm-serif text-[clamp(34px,6vw,56px)] leading-[1.05] text-balance">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

const DEFAULT_MESSAGE =
  'Nos conocimos con arena en los pies y sal en el pelo, y desde entonces cada ola nos ha traído de vuelta al mismo lugar: el uno al otro. Queremos decirnos que sí frente al mar, con la gente que más queremos como testigo.';

interface StorySectionProps {
  message: string | null;
  families: string;
  photoUrl: string | null;
}

/** The couple's photo in an arch, a starfish resting on its corner, beside their words and the families who bless them. */
export function StorySection({ message, families, photoUrl }: StorySectionProps) {
  return (
    <Section id="historia">
      <div className={cn('grid items-center gap-12', photoUrl && 'md:grid-cols-[0.85fr_1.15fr] md:gap-16')}>
        {photoUrl && (
          <Reveal className="relative mx-auto w-full max-w-xs md:max-w-none">
            <div className="aspect-[4/5] overflow-hidden rounded-t-full border-[6px] border-(--card) bg-(--accent) shadow-xl">
              <img src={photoUrl} alt="" className="size-full object-cover" />
            </div>
            <Starfish animated className="absolute -right-4 -bottom-5 size-16 drop-shadow-md" />
            <Shell className="absolute -bottom-4 -left-3 size-12 drop-shadow-sm" wait={-1.5} />
          </Reveal>
        )}
        <Reveal className={cn(!photoUrl && 'mx-auto max-w-2xl text-center')}>
          <p className={EYEBROW}>Nuestra historia</p>
          <p className="mt-4 font-dm-serif text-[clamp(30px,4.5vw,46px)] leading-[1.05]">Dos caminos en la arena</p>
          <p className="mt-6 text-lg leading-relaxed text-pretty text-(--foreground-soft) sm:text-xl">{message || DEFAULT_MESSAGE}</p>
          {families && (
            <div className="mt-8">
              <p className="text-sm font-semibold text-(--muted-foreground)">Con la bendición de</p>
              <p className="mt-1 text-lg font-bold">{families}</p>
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

/** Each family on a card crowned by a shell, and the godparents in a list with starfish. */
export function FamilySection({ parents, godparents }: FamilySectionProps) {
  return (
    <Section id="familia" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Nuestras familias"
        title="Nuestro puerto seguro"
        description="Ellos nos enseñaron a navegar la vida. Hoy sus mareas se juntan en la nuestra."
      />
      <Reveal className={cn('mx-auto grid gap-6', parents.length > 1 ? 'max-w-3xl sm:grid-cols-2' : 'max-w-sm')}>
        {parents.map((group, index) => (
          <Card key={`${index}-${group.role}`} className="px-6 pt-8 pb-9 text-center">
            <Shell className="mx-auto size-14" wait={index * -1.3} />
            <p className={cn('mt-4', EYEBROW)}>{group.role}</p>
            <div className="mt-4 grid gap-1">
              {group.names.map((name) => (
                <p key={name} className="font-dm-serif text-[clamp(21px,3vw,26px)] leading-tight text-balance">
                  {name}
                </p>
              ))}
            </div>
          </Card>
        ))}
      </Reveal>

      {godparents.length > 0 && (
        <Reveal className="mx-auto mt-14 max-w-3xl">
          <Card className="divide-y divide-(--border)">
            <p className="px-6 py-4 text-center text-sm font-bold text-(--muted-foreground)">Y nos acompañan como padrinos</p>
            {godparents.map((group, index) => (
              <div key={`${index}-${group.role}`} className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-2 text-xs font-extrabold tracking-[0.18em] text-(--primary) uppercase">
                  <Starfish className="size-4" />
                  {group.role}
                </p>
                <p className="font-dm-serif text-lg">{group.names.join(' y ')}</p>
              </div>
            ))}
          </Card>
        </Reveal>
      )}
    </Section>
  );
}

function VenueCard({ venue }: { venue: Venue }) {
  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="relative aspect-[16/10] bg-(--accent)">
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
        {venue.image && (
          <>
            <div className="absolute inset-0 bg-[linear-gradient(to_top,oklch(0.24_0.05_245/0.7),transparent_60%)]" aria-hidden="true" />
            {venue.time && <p className="absolute bottom-6 left-5 font-dm-serif text-4xl text-white tabular-nums">{venue.time}</p>}
          </>
        )}
        <WaveEdge className="absolute inset-x-0 -bottom-px h-5! text-(--card) sm:h-6!" />
      </div>
      <div className="flex flex-1 flex-col p-6 pt-4">
        <p className={EYEBROW}>
          <span aria-hidden="true">{venue.icon}</span> {venue.tag}
        </p>
        <h3 className="mt-2 font-dm-serif text-[26px] leading-tight">{venue.name}</h3>
        {!venue.image && venue.time && <p className="mt-2 text-lg font-bold tabular-nums">{venue.time}</p>}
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
            className={buttonClass('default', 'default', 'mt-auto self-start rounded-full max-sm:mt-6 sm:mt-6')}
          >
            <Navigation aria-hidden="true" />
            Cómo llegar
          </a>
        )}
      </div>
    </Card>
  );
}

/** The venues as cards whose photo melts into the card in a wave, with the time over it. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares">
      <SectionTitle
        eyebrow="Dónde nos vemos"
        title="Frente al mar"
        description="Toca «Cómo llegar» y la ruta se abre en tu teléfono. Te esperamos con los pies en la arena."
      />
      <Reveal className={cn('mx-auto grid gap-6', venues.length > 1 ? 'max-w-4xl sm:grid-cols-2' : 'max-w-md')}>
        {venues.map((venue) => (
          <VenueCard key={`${venue.tag}-${venue.name}`} venue={venue} />
        ))}
      </Reveal>
    </Section>
  );
}

/** The program as footprints along the shore: a dotted trail with a footprint at each moment, the time beside it. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Section id="programa" className="bg-(--muted)">
      <SectionTitle eyebrow="El programa" title="Un día de sol y mar" description="Así lo viviremos, de la ceremonia en la arena a la fiesta bajo las estrellas." />
      <Reveal className="mx-auto max-w-2xl">
        <ol className="relative grid gap-8">
          <span className="absolute top-3 bottom-3 left-[94px] border-l-2 border-dashed border-(--primary)/40 sm:left-[126px]" aria-hidden="true" />
          {items.map((item) => (
            <li key={`${item.time}-${item.title}`} className="relative grid grid-cols-[80px_1fr] gap-7 sm:grid-cols-[110px_1fr] sm:gap-9">
              <p className="pt-0.5 text-right font-dm-serif text-2xl tabular-nums sm:text-3xl">{item.time}</p>
              <span
                className="absolute top-0.5 left-[83px] flex size-6 items-center justify-center rounded-full bg-(--primary) text-(--primary-foreground) ring-4 ring-(--muted) sm:left-[115px]"
                aria-hidden="true"
              >
                <Footprints className="size-3.5" />
              </span>
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold">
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

/** A band under the sea: waves roll along its top while bubbles rise over the countdown. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <section className="px-5 py-6 sm:px-8">
      <Reveal className="pla-underwater relative mx-auto max-w-5xl overflow-hidden rounded-[calc(var(--radius)+16px)] px-6 pt-24 pb-14 text-center text-white sm:px-12">
        <div className="absolute inset-x-0 top-0 h-16 bg-(--sea-light)/40">
          <Sea
            className="top-6"
            layers={[
              { fill: 'var(--sea-light)', top: 0, amplitude: 6, length: 160, every: 18, wait: 0 },
              { fill: 'var(--sea)', top: 30, amplitude: 8, length: 200, every: -14, wait: -2 },
            ]}
          />
        </div>
        <Bubbles />
        <p className="relative text-xs font-extrabold tracking-[0.3em] uppercase opacity-85">Cuenta regresiva</p>
        <p className="relative mt-2 font-dm-serif text-[clamp(30px,5vw,46px)]">Faltan pocas mareas</p>
        <div className="relative mx-auto mt-8 grid max-w-xl grid-cols-4 divide-x divide-white/25" role="timer" aria-label="Tiempo que falta para la boda">
          {UNITS.map((label, index) => (
            <div key={label} className="px-1">
              <p className="font-dm-serif text-[clamp(34px,7vw,60px)] leading-none tabular-nums">{String(values[index]).padStart(2, '0')}</p>
              <p className="mt-2 text-[11px] font-bold tracking-[0.15em] uppercase opacity-80">{label}</p>
            </div>
          ))}
        </div>
        {venues.length > 0 && calendar.dateTime && (
          <button
            type="button"
            onClick={() => downloadEventCalendar(calendar, venues)}
            className={buttonClass('outline', 'lg', 'relative mt-9 rounded-full border-white/40 bg-transparent text-white hover:bg-white/10')}
          >
            <CalendarPlus aria-hidden="true" />
            Guardar la fecha
          </button>
        )}
      </Reveal>
    </section>
  );
}

/** The photos on a strip that scrolls sideways (snapping), tilted like snapshots left on the sand; each opens the lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) => stripRef.current?.scrollBy({ left: direction * stripRef.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section id="galeria" className="scroll-mt-16 overflow-hidden py-20 sm:py-28">
      <div className="mx-auto flex max-w-5xl items-end justify-between gap-6 px-5 sm:px-8">
        <SectionTitle eyebrow="Nuestro álbum" title="Postales de nosotros" description="Algunos recuerdos que la marea nos fue dejando." centered={false} />
        <div className="mb-12 hidden shrink-0 gap-2 sm:mb-16 sm:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label="Fotos anteriores" className={buttonClass('outline', 'icon', 'rounded-full')}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Fotos siguientes" className={buttonClass('outline', 'icon', 'rounded-full')}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        ref={stripRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pt-3 pb-6 [scrollbar-width:none] sm:gap-7 sm:px-[max(2rem,calc((100vw-64rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
            className={cn(
              'group w-[min(250px,70vw)] shrink-0 cursor-zoom-in snap-start rounded-(--radius) bg-(--card) p-2.5 pb-3 text-left shadow-lg ring-1 ring-(--border) transition-transform duration-500 outline-none hover:rotate-0 focus-visible:ring-[3px] focus-visible:ring-(--ring)/50 sm:w-64',
              index % 2 ? 'rotate-[1.5deg]' : '-rotate-[1.5deg]',
            )}
          >
            <span className="block aspect-[3/4] overflow-hidden rounded-[calc(var(--radius)-6px)] bg-(--accent)">
              <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </span>
            {image.caption && <span className="mt-2 block px-1 font-satisfy text-xl text-(--primary)">{image.caption}</span>}
          </button>
        ))}
      </div>
      <Lightbox
        images={images}
        currentIndex={openIndex ?? 0}
        isOpen={openIndex !== null}
        onClose={() => setOpenIndex(null)}
        onNavigate={(direction) => setOpenIndex((index) => (index === null ? null : (index + direction + images.length) % images.length))}
      />
    </section>
  );
}

interface DressCodeSectionProps {
  dressCode: DressCodeData | null;
  swatches: ColorSwatchData[];
}

/** The attire on cards, a tip for the sand, the reserved color as a note and the palette as pebbles on the shore. */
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
        description={dressCode?.description || 'Telas ligeras que se muevan con la brisa y colores frescos, como el mar a mediodía.'}
      />
      <Reveal className="mx-auto grid max-w-3xl gap-5">
        {looks.length > 0 && (
          <div className={cn('grid gap-4', looks.length > 1 && 'sm:grid-cols-2')}>
            {looks.map((look) => (
              <Card key={look.label} className="p-6 text-center">
                <p className={EYEBROW}>{look.label}</p>
                <p className="mt-2 font-dm-serif text-2xl">{look.value}</p>
              </Card>
            ))}
          </div>
        )}
        <p className="flex gap-3 rounded-(--radius) bg-(--accent) p-4 text-sm leading-relaxed text-(--accent-foreground)">
          <Footprints className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            <span className="font-bold">Consejo de arena: </span>
            los tacones de aguja se hunden; mejor sandalias, alpargatas o tacón ancho. ¡Y unos lentes de sol!
          </span>
        </p>
        {dressCode?.reservedColor && (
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
        {swatches.length > 0 && (
          <div className="mt-6">
            <p className="text-center text-sm font-bold text-(--muted-foreground)">Tonos que nos encantaría ver</p>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-6">
              {swatches.map((swatch, index) => (
                <li key={`${swatch.hex}-${swatch.label}`} className="flex w-20 flex-col items-center gap-2 text-center">
                  <span
                    className="block h-14 w-16 border border-black/5 shadow-[inset_-4px_-6px_10px_rgb(0_0_0/0.12),0_4px_8px_rgb(0_0_0/0.08)]"
                    style={{ backgroundColor: swatch.hex, borderRadius: PEBBLES[index % PEBBLES.length] }}
                  />
                  <span className="text-[11px] leading-tight font-bold text-(--muted-foreground)">{swatch.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Reveal>
    </Section>
  );
}

/** Uneven rounded corners, so each swatch looks like a different pebble. */
const PEBBLES = ['58% 42% 47% 53% / 52% 46% 54% 48%', '45% 55% 60% 40% / 50% 58% 42% 50%', '52% 48% 40% 60% / 44% 52% 48% 56%', '62% 38% 54% 46% / 56% 44% 56% 44%'];

interface FooterProps {
  names: [string, string];
  dateLabel: string;
  closingMessage: string | null;
  tagline: string | null;
}

/** The beach at night: stars and a full moon over the closing words, its light shimmering on the sea below the names. */
export function Footer({ names, dateLabel, closingMessage, tagline }: FooterProps) {
  const conviteUrl = useConviteUrl();

  return (
    <footer className="ui-dark relative overflow-hidden px-5 pt-40 pb-52 text-center sm:pt-32">
      <NightBeach />
      <Palm className="absolute bottom-16 -left-10 w-36 opacity-90 sm:w-48" />
      <Palm className="absolute -right-10 bottom-14 w-28 -scale-x-100 opacity-90 sm:w-40" wait={-3} />
      <p className="relative mx-auto max-w-md text-lg leading-relaxed text-pretty">
        {closingMessage || 'Gracias por venir hasta la orilla del mar a celebrar con nosotros. Que la fiesta dure hasta que salga la luna.'}
      </p>
      <p className="relative mt-8 font-satisfy text-6xl sm:text-7xl">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </p>
      {dateLabel && <p className="relative mt-4 text-sm tracking-[0.3em] text-(--muted-foreground) tabular-nums">{dateLabel}</p>}
      {tagline && <p className="relative mx-auto mt-4 max-w-sm text-sm text-pretty text-(--muted-foreground)">{tagline}</p>}
      <div className="relative mx-auto mt-12 h-px max-w-xs bg-(--border)" />
      <p className="relative mt-6 text-xs text-(--muted-foreground)">Hecho con cariño en</p>
      <Link href={conviteUrl} className="relative mx-auto mt-2 block w-fit">
        <img src={logoHorizontal} alt="Convite" className="h-7 opacity-60 brightness-0 invert" />
      </Link>
    </footer>
  );
}
