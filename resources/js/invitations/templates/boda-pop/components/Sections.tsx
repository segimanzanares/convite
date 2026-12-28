import { useRef, useState, type ReactNode } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight, MapPin, Navigation, TriangleAlert } from 'lucide-react';
import { SiteCredit } from '../../../components/footer/SiteCredit';
import { Lightbox } from '../../../components/gallery/Lightbox';
import { Reveal } from '../../../components/shared/Reveal';
import { Section } from '../../../components/ui/primitives';
import { cn } from '../../../components/ui/styles';
import type { HonorGroup } from '../../../components/xv/HonorSection';
import { useCountdown } from '../../../hooks/useCountdown';
import { nameSize } from '../../../lib/nameSize';
import type { ColorSwatchData, DressCodeData, GalleryImage, ProgramItem, Venue } from '../../../types/wedding';
import { downloadEventCalendar, type CalendarOccasion } from '../../../utils/calendar';
import { CountShape, FlowerPhoto, RibbonFlower, Tile, TileWall } from './PopArt';
import { tileAt } from './tiles';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-anybody font-black';
/** The line over a title. */
export const EYEBROW = 'text-lg font-bold';
/** The poster's buttons; each use adds its colors. */
export const PILL =
  'inline-flex h-13 cursor-pointer items-center justify-center gap-2 rounded-full px-8 text-lg font-bold no-underline transition-transform duration-200 outline-none hover:scale-105 focus-visible:ring-[4px] focus-visible:ring-(--ring) [&_svg]:size-5';

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
}

/** A title as wide as a headline, on the left, with its lead. */
export function SectionTitle({ eyebrow, title, description }: SectionTitleProps) {
  return (
    <Reveal className="mb-10 sm:mb-14">
      <p className={EYEBROW}>{eyebrow}</p>
      <h2 className={cn('mt-2 max-w-4xl text-[clamp(38px,8.5vw,92px)] leading-[0.92] text-balance uppercase', TITLE)}>{title}</h2>
      {description && <p className="mt-5 max-w-2xl text-lg leading-snug font-medium text-pretty sm:text-xl">{description}</p>}
    </Reveal>
  );
}

/** A ribbon of words that never stops, with a flower spinning between them. */
export function Ribbon({ words, className }: { words: string[]; className?: string }) {
  // Two equal halves, each wider than any screen, so the loop has no seam
  const half = Array.from({ length: 4 }, () => words).flat();

  return (
    <div className={cn('overflow-hidden py-4 sm:py-5', className)}>
      <p className="sr-only">{words.join(', ')}</p>
      <div className="pop-marquee flex w-max" aria-hidden="true">
        {[...half, ...half].map((word, index) => (
          <span key={index} className={cn('flex items-center gap-6 pr-6 text-2xl whitespace-nowrap uppercase sm:text-3xl', TITLE)}>
            {word}
            <RibbonFlower className="size-7" />
          </span>
        ))}
      </div>
    </div>
  );
}

const DEFAULT_MESSAGE =
  'Uno es de los que llegan temprano y el otro llega cuando ya empezó la fiesta. No combinamos en casi nada, y justo por eso combinamos tanto. Nos preguntamos si íbamos en serio, y la respuesta es esta invitación.';

interface StorySectionProps {
  message: string | null;
  families: string;
  photoUrl: string | null;
}

/** The couple's photo cut out as a flower beside their words. */
export function StorySection({ message, families, photoUrl }: StorySectionProps) {
  return (
    <Section id="historia" className="overflow-hidden">
      <div className={cn('grid items-center gap-14', photoUrl && 'md:grid-cols-2 md:gap-20')}>
        <Reveal>
          <p className={EYEBROW}>Nuestra historia</p>
          <h2 className={cn('mt-2 text-[clamp(38px,8vw,76px)] leading-[0.92] uppercase', TITLE)}>Spoiler: dijimos que sí</h2>
          <p className="mt-6 text-xl leading-snug font-medium text-pretty sm:text-2xl">{message || DEFAULT_MESSAGE}</p>
          {families && (
            <p className="mt-6 text-lg">
              Invitan, con todo y porras: <span className="font-bold">{families}</span>
            </p>
          )}
        </Reveal>
        {photoUrl && (
          <Reveal className="mx-auto w-full max-w-md px-4">
            <FlowerPhoto src={photoUrl} className="w-full" />
          </Reveal>
        )}
      </div>
    </Section>
  );
}

interface FamilySectionProps {
  parents: HonorGroup[];
  godparents: HonorGroup[];
}

/** Each family on a block with one round corner, and the godparents as the credits of a poster. */
export function FamilySection({ parents, godparents }: FamilySectionProps) {
  const blocks = ['bg-(--violet) text-white rounded-tl-[6rem]', 'bg-(--primary) text-(--primary-foreground) rounded-br-[6rem]'];

  return (
    <div className="relative bg-(--orange)">
      <div className="pop-scallop absolute inset-x-0 top-0 text-(--yellow)" aria-hidden="true" />
      <Section id="familia" className="pt-28! sm:pt-36!">
        <SectionTitle eyebrow="Nuestras familias" title="Los fans número uno" description="Los primeros en aplaudirnos, en regañarnos y en llorar cuando les dimos la noticia." />
        <Reveal className={cn('grid gap-4', parents.length > 1 && 'sm:grid-cols-2')}>
          {parents.map((group, index) => (
            <div key={`${index}-${group.role}`} className={cn('flex min-h-64 flex-col justify-end rounded-(--radius) p-8', blocks[index % blocks.length])}>
              <p className={EYEBROW}>{group.role}</p>
              <div className="mt-3 grid gap-2">
                {group.names.map((name) => (
                  <p key={name} className={cn('text-[clamp(22px,3vw,30px)] leading-[1.02] text-balance', TITLE)}>
                    {name}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </Reveal>
        {godparents.length > 0 && (
          <Reveal className="mt-14">
            <p className={cn('text-3xl uppercase sm:text-4xl', TITLE)}>Con la actuación especial de</p>
            <dl className="mt-5 border-t-4 border-(--ink)">
              {godparents.map((group, index) => (
                <div key={`${index}-${group.role}`} className="flex flex-col gap-0.5 border-b-4 border-(--ink) py-4 sm:flex-row sm:items-baseline sm:justify-between">
                  <dt className="text-lg font-medium">{group.role}</dt>
                  <dd className="text-xl font-bold sm:text-2xl">{group.names.join(' y ')}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
      </Section>
    </div>
  );
}

function VenueCard({ venue, index }: { venue: Venue; index: number }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[2.5rem] bg-(--card) text-(--card-foreground)">
      <div className="relative aspect-[4/3]">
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
        ) : (
          <TileWall rows={4} wideRows={1} className="absolute inset-0 overflow-hidden" />
        )}
        <Tile spec={tileAt(index * 5 + 6)} index={index} className="absolute right-0 bottom-0 size-24 rounded-tl-[2rem]" />
      </div>
      <div className="flex flex-1 flex-col p-7">
        <p className={EYEBROW}>
          <span aria-hidden="true">{venue.icon}</span> {venue.tag}
        </p>
        <h3 className={cn('mt-1 text-[clamp(26px,3.4vw,34px)] leading-[1] text-balance uppercase', TITLE)}>{venue.name}</h3>
        {venue.time && <p className={cn('mt-4 text-3xl text-(--primary) tabular-nums', TITLE)}>{venue.time}</p>}
        {venue.addressLines.length > 0 && (
          <p className="mt-3 flex gap-2 text-lg leading-snug">
            <MapPin className="mt-1 size-5 shrink-0" aria-hidden="true" />
            <span>
              {venue.addressLines.map((line, lineIndex) => (
                <span key={`${lineIndex}-${line}`} className="block">
                  {line}
                </span>
              ))}
            </span>
          </p>
        )}
        {venue.directionsUrl && (
          <div className="mt-auto pt-7">
            <a href={venue.directionsUrl} target="_blank" rel="noopener noreferrer" className={cn(PILL, 'bg-(--lime) text-(--ink)')}>
              <Navigation aria-hidden="true" />
              Cómo llegar
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares" className="bg-(--primary) text-(--primary-foreground)">
      <SectionTitle eyebrow="Dónde es" title="Cáele aquí" description="Guarda la ubicación desde ahora: no aceptamos «me perdí» como pretexto." />
      <Reveal className={cn('grid gap-6', venues.length > 1 ? 'sm:grid-cols-2' : 'max-w-lg')}>
        {venues.map((venue, index) => (
          <VenueCard key={`${venue.tag}-${venue.name}`} venue={venue} index={index} />
        ))}
      </Reveal>
    </Section>
  );
}

const STRIPES = [
  'bg-(--lime) text-(--ink)',
  'bg-(--orange) text-(--ink)',
  'bg-(--violet) text-white',
  'bg-(--yellow) text-(--ink)',
  'bg-(--primary) text-(--primary-foreground)',
];

/** The program as a set list: one full-width stripe per moment, its hour in large type and a tile dancing at the end. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <section id="programa" className="scroll-mt-16">
      <div className="px-5 pt-20 sm:px-8 sm:pt-28">
        <div className="mx-auto max-w-5xl">
          <SectionTitle eyebrow="El programa" title="El orden del desorden" description="Un plan para que nadie se pierda nada. Después del brindis, ya no prometemos orden." />
        </div>
      </div>
      <ol>
        {items.map((item, index) => (
          <li key={`${item.time}-${item.title}`} className={cn('px-5 sm:px-8', STRIPES[index % STRIPES.length])}>
            <Reveal className="mx-auto flex max-w-5xl items-center gap-4 py-7 sm:gap-10 sm:py-8">
              <div className="flex-1 sm:grid sm:grid-cols-[230px_1fr] sm:items-center sm:gap-8">
                <p className={cn('text-[clamp(34px,6vw,52px)] leading-none tabular-nums', TITLE)}>{item.time}</p>
                <div className="mt-2 sm:mt-0">
                  <h3 className="text-2xl leading-tight font-bold sm:text-3xl">
                    {item.icon && <span aria-hidden="true">{item.icon} </span>}
                    {item.title}
                  </h3>
                  {item.description && <p className="mt-1 text-lg leading-snug">{item.description}</p>}
                </div>
              </div>
              <Tile spec={STRIPE_TILES[index % STRIPE_TILES.length]} index={index} className="size-20 shrink-0 rounded-[1.4rem] sm:size-28 sm:rounded-[2rem]" />
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** One tile per stripe, on a background that stands out from it. */
const STRIPE_TILES = [
  { figure: 'heart', background: 'var(--violet)', a: 'var(--orange)', b: 'var(--orange)' },
  { figure: 'glass', background: 'var(--yellow)', a: 'var(--violet)', b: 'var(--primary)' },
  { figure: 'smile', background: 'var(--orange)', a: 'var(--yellow)', b: 'var(--ink)' },
  { figure: 'union', background: 'white', a: 'var(--orange)', b: 'var(--primary)' },
  { figure: 'disco', background: 'var(--yellow)', a: 'var(--violet)', b: 'var(--lime)' },
] as const;

const UNITS = ['días', 'horas', 'minutos', 'segundos'] as const;

interface CountdownSectionProps {
  targetDateTime: string;
  calendar: CalendarOccasion;
  venues: Venue[];
}

/** The time left over four shapes that spin, on deep violet. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <Section id="cuenta" className="bg-(--ink) text-white">
      <SectionTitle eyebrow="Cuenta regresiva" title="Ve calentando la garganta" description="Cuando esto llegue a cero, toca gritar «¡vivan los novios!»." />
      <Reveal>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4" role="timer" aria-label="Tiempo que falta para la boda">
          {UNITS.map((label, index) => (
            <div key={label} className={cn('relative flex aspect-square flex-col items-center justify-center', index === 3 ? 'text-(--primary-foreground)' : 'text-(--ink)')}>
              <CountShape index={index} className="absolute inset-0 size-full" />
              <p className={cn('relative text-[clamp(44px,8vw,76px)] leading-none tabular-nums', TITLE)}>{String(values[index]).padStart(2, '0')}</p>
              <p className="relative text-lg font-bold">{label}</p>
            </div>
          ))}
        </div>
        {venues.length > 0 && calendar.dateTime && (
          <button type="button" onClick={() => downloadEventCalendar(calendar, venues)} className={cn(PILL, 'mt-12 bg-(--yellow) text-(--ink)')}>
            <CalendarPlus aria-hidden="true" />
            Apartar la fecha
          </button>
        )}
      </Reveal>
    </Section>
  );
}

/** The outlines the photos take in turns: arch, circle, leaf and petal. */
const CUTS = ['rounded-t-full rounded-b-[2rem]', 'rounded-full', 'rounded-tl-[9rem] rounded-br-[9rem] rounded-tr-[2rem] rounded-bl-[2rem]', 'rounded-tr-[9rem] rounded-tl-[2rem] rounded-b-[2rem]'];
const ARROW = 'flex size-13 cursor-pointer items-center justify-center rounded-full bg-(--ink) text-white outline-none focus-visible:ring-[4px] focus-visible:ring-(--ring)';

/** The photos, each cut in a different shape, on a strip that scrolls sideways; each opens the lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) => stripRef.current?.scrollBy({ left: direction * stripRef.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section id="galeria" className="scroll-mt-16 overflow-hidden py-20 sm:py-28">
      <div className="mx-auto flex max-w-5xl items-end justify-between gap-6 px-5 sm:px-8 lg:px-0">
        <SectionTitle eyebrow="Nuestro álbum" title="Pruebas de amor" description="Evidencia número uno: nos reímos igual de fuerte. Toca una foto para verla en grande." />
        <div className="mb-14 hidden shrink-0 gap-2 sm:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label="Fotos anteriores" className={ARROW}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Fotos siguientes" className={ARROW}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        ref={stripRef}
        className="flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:gap-7 sm:px-[max(2rem,calc((100vw-64rem)/2))] sm:scroll-px-[max(2rem,calc((100vw-64rem)/2))] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
            className="group w-[min(280px,74vw)] shrink-0 cursor-zoom-in snap-start rounded-[2rem] text-left outline-none focus-visible:ring-[4px] focus-visible:ring-(--ring) sm:w-80"
          >
            <span className={cn('block aspect-[4/5] overflow-hidden bg-(--orange)', CUTS[index % CUTS.length])}>
              <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </span>
            {image.caption && <span className="mt-3 block text-center text-xl font-bold">{image.caption}</span>}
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

const SWATCH_CUTS = ['rounded-full', 'rounded-tl-full', 'rounded-t-full', 'rounded-br-full', 'rounded-tl-full rounded-br-full', 'rounded-[28%]'];

/** The attire on two blocks, the reserved color as a note and the palette as cut-out shapes. */
export function DressCodeSection({ dressCode, swatches }: DressCodeSectionProps) {
  const looks = [
    { label: 'Ellos', value: dressCode?.men },
    { label: 'Ellas', value: dressCode?.women },
  ].filter((look): look is { label: string; value: string } => Boolean(look.value));

  return (
    <div className="relative bg-(--orange)">
      <div className="pop-scallop absolute inset-x-0 top-0 text-(--yellow)" aria-hidden="true" />
      <Section id="vestimenta" className="pt-28! sm:pt-36!">
        <SectionTitle
          eyebrow="Código de vestimenta"
          title={dressCode?.type ?? 'Ven con todo'}
          description={dressCode?.description || 'Es el día de sacar ese color que nunca te atreves a usar. Entre más se vea en las fotos, mejor.'}
        />
        <Reveal>
          {looks.length > 0 && (
            <div className={cn('grid gap-4', looks.length > 1 && 'sm:grid-cols-2')}>
              {looks.map((look, index) => (
                <div key={look.label} className={cn('rounded-(--radius) p-8', index % 2 ? 'rounded-tr-[5rem] bg-(--lime)' : 'rounded-bl-[5rem] bg-(--violet) text-white')}>
                  <p className={EYEBROW}>{look.label}</p>
                  <p className={cn('mt-2 text-[clamp(24px,3.4vw,32px)] leading-[1.02] text-balance', TITLE)}>{look.value}</p>
                </div>
              ))}
            </div>
          )}
          {dressCode?.reservedColor && (
            <p role="note" className="mt-4 flex gap-3 rounded-(--radius) bg-white p-6 text-lg leading-snug">
              <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <span>
                Única regla: el color{' '}
                {dressCode.reservedColor.hex && (
                  <span className="mx-0.5 inline-block size-4 rounded-full border-2 border-current align-[-2px]" style={{ backgroundColor: dressCode.reservedColor.hex }} />
                )}{' '}
                <strong className="font-bold">{dressCode.reservedColor.name}</strong> {dressCode.reservedColor.description}
              </span>
            </p>
          )}
          {swatches.length > 0 && (
            <div className="mt-14">
              <p className={cn('text-3xl uppercase sm:text-4xl', TITLE)}>Súbele al color</p>
              <ul className="mt-6 grid grid-cols-3 gap-4 sm:grid-cols-6">
                {swatches.map((swatch, index) => (
                  <li key={`${swatch.hex}-${swatch.label}`}>
                    <span
                      className={cn('block aspect-square border-4 border-white transition-transform duration-300 hover:rotate-90', SWATCH_CUTS[index % SWATCH_CUTS.length])}
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="mt-2 block text-center leading-tight font-bold">{swatch.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Reveal>
      </Section>
    </div>
  );
}

interface FooterProps {
  names: [string, string];
  dateLabel: string;
  closingMessage: string | null;
  tagline: string | null;
}

/** The end of the poster: the tiles once more and the names dancing over the closing words. */
export function Footer({ names, dateLabel, closingMessage, tagline }: FooterProps) {
  return (
    <footer className="overflow-hidden bg-(--ink) text-white">
      <TileWall rows={2} wideRows={1} offset={7} />
      <div className="mx-auto max-w-5xl px-5 pt-16 pb-28 sm:px-8">
        <p className="max-w-2xl text-2xl leading-snug font-bold text-pretty sm:text-3xl">
          {closingMessage || 'Trae zapatos cómodos y la voz descansada: esa noche la pista es de todos.'}
        </p>
        <p className="mt-12 font-anybody leading-[0.88] font-black uppercase [contain:layout]" style={{ fontSize: nameSize(names, { max: 150, width: 88, em: 0.92 }) }}>
          <span className="pop-duet block whitespace-nowrap text-(--yellow)">{names[0]}</span>
          <span className="pop-duet pop-duet-second block text-right whitespace-nowrap text-(--orange)">
            <span className="sr-only">y </span>
            {names[1]}
          </span>
        </p>
        <div className="mt-10 flex flex-col gap-1 text-lg sm:flex-row sm:justify-between">
          {dateLabel && <p className="font-bold tabular-nums">{dateLabel}</p>}
          {tagline && <p className="text-pretty">{tagline}</p>}
        </div>
        <SiteCredit labelClassName="mt-14 text-center text-sm" linkClassName="mx-auto mt-2 block w-fit" logoClassName="h-7" conviteLogoClassName="brightness-0 invert" />
      </div>
    </footer>
  );
}
