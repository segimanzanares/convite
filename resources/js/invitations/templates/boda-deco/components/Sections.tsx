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
import type { ColorSwatchData, DressCodeData, GalleryImage, ProgramItem, Venue } from '../../../types/wedding';
import { downloadEventCalendar, type CalendarOccasion } from '../../../utils/calendar';
import { Champagne, DecoDivider, DecoFrame, Sparkles, Sunburst } from './DecoArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-poiret font-normal';
/** The small uppercase eyebrow in gold. */
export const EYEBROW = 'text-xs font-semibold tracking-[0.4em] text-(--primary) uppercase';

/** The "&" between the names, in Poiret One. */
export function Ampersand({ className }: { className?: string }) {
  return <span className={cn('font-poiret font-normal', className)}>&amp;</span>;
}

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
}

/** An eyebrow, a Poiret One title, a gold divider with a diamond and a muted lead, centered. */
export function SectionTitle({ eyebrow, title, description }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      <p className={EYEBROW}>{eyebrow}</p>
      <h2 className="mt-5 font-poiret text-[clamp(36px,6vw,56px)] leading-[1.05] text-balance">{title}</h2>
      <DecoDivider className="mx-auto mt-6 w-36" />
      {description && <p className="mt-6 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

const DEFAULT_MESSAGE =
  'Hay noches que merecen vestirse de gala. La nuestra empezó con un baile que ninguno quería terminar, y hoy queremos celebrar que lo seguiremos bailando toda la vida. Acompáñanos a brindar por el amor, la música y los años que vienen.';

/** The couple's words on ivory inside a stepped gold frame, and the families who bless them. */
export function StorySection({ message, families }: { message: string | null; families: string }) {
  return (
    <section id="historia" className="deco-ivory scroll-mt-4 px-5 py-20 sm:px-8 sm:py-28">
      <Reveal className="relative mx-auto max-w-3xl px-8 py-16 text-center sm:px-16 sm:py-20">
        <DecoFrame />
        <p className={EYEBROW}>Nuestra historia</p>
        <p className="mt-8 font-poiret text-[clamp(24px,3.6vw,34px)] leading-snug text-balance">{message || DEFAULT_MESSAGE}</p>
        {families && (
          <div className="mt-10">
            <DecoDivider className="mx-auto w-28" />
            <p className="mt-5 text-xs font-semibold tracking-[0.3em] text-(--muted-foreground) uppercase">Con la bendición de</p>
            <p className="mt-2 text-lg font-semibold">{families}</p>
          </div>
        )}
      </Reveal>
    </section>
  );
}

interface FamilySectionProps {
  parents: HonorGroup[];
  godparents: HonorGroup[];
}

/** The two families in columns split by a gold line with a diamond, and the godparents in octagon badges below. */
export function FamilySection({ parents, godparents }: FamilySectionProps) {
  return (
    <Section id="familia">
      <SectionTitle
        eyebrow="Nuestras familias"
        title="Con la bendición de nuestros padres"
        description="Su ejemplo nos enseñó que el amor se celebra en grande. Esta noche brindamos también por ellos."
      />
      <Reveal className={cn('relative mx-auto grid gap-12', parents.length > 1 ? 'max-w-3xl sm:grid-cols-2 sm:gap-0' : 'max-w-md')}>
        {parents.length > 1 && (
          <span className="absolute inset-y-0 left-1/2 hidden w-px bg-(--gold)/40 sm:block" aria-hidden="true">
            <span className="absolute top-1/2 left-1/2 size-3 -translate-1/2 rotate-45 bg-(--gold)" />
          </span>
        )}
        {parents.map((group, index) => (
          <div key={`${index}-${group.role}`} className="px-6 text-center">
            <p className={EYEBROW}>{group.role}</p>
            <div className="mt-5 grid gap-2">
              {group.names.map((name) => (
                <p key={name} className="font-poiret text-[clamp(26px,3.6vw,32px)] leading-tight text-balance">
                  {name}
                </p>
              ))}
            </div>
          </div>
        ))}
      </Reveal>

      {godparents.length > 0 && (
        <Reveal className="mx-auto mt-16 max-w-4xl">
          <p className="text-center text-xs font-semibold tracking-[0.3em] text-(--muted-foreground) uppercase">Y nos acompañan como padrinos</p>
          <ul className={cn('mt-8 grid gap-4', godparents.length > 1 && 'sm:grid-cols-2', godparents.length > 2 && 'lg:grid-cols-3')}>
            {godparents.map((group, index) => (
              <li key={`${index}-${group.role}`} className="deco-octagon bg-(--gold)/60 p-px">
                <div className="deco-octagon bg-(--card) px-8 py-6 text-center">
                  <p className="text-[11px] font-semibold tracking-[0.25em] text-(--primary) uppercase">{group.role}</p>
                  <p className="mt-2 font-medium">{group.names.join(' y ')}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </Section>
  );
}

function VenueCard({ venue }: { venue: Venue }) {
  return (
    <Card className="flex flex-col overflow-visible border-(--gold)/40 bg-(--card) p-4 pb-6">
      <div className="deco-step relative aspect-[4/3] bg-(--secondary)">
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
          <div className="flex size-full items-center justify-center text-6xl" aria-hidden="true">
            {venue.icon || '🥂'}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col items-center px-2 pt-6 text-center">
        <p className={EYEBROW}>{venue.tag}</p>
        <h3 className="mt-3 font-poiret text-[30px] leading-tight">{venue.name}</h3>
        {venue.time && <p className="mt-3 text-sm font-semibold tracking-[0.25em] text-(--primary) tabular-nums">{venue.time}</p>}
        {venue.addressLines.length > 0 && (
          <p className="mt-3 flex justify-center gap-2 text-sm text-(--muted-foreground)">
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
            className={buttonClass('outline', 'default', 'mt-auto border-(--gold)/50 bg-transparent text-xs tracking-[0.2em] uppercase max-sm:mt-6 sm:mt-7')}
          >
            <Navigation aria-hidden="true" />
            Cómo llegar
          </a>
        )}
      </div>
    </Card>
  );
}

/** The venues as cards whose photo has a stepped, ziggurat top. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares" className="bg-(--muted)">
      <SectionTitle eyebrow="Dónde nos vemos" title="Ceremonia y recepción" description="Toca «Cómo llegar» y la ruta se abre en tu teléfono." />
      <Reveal className={cn('mx-auto grid gap-6', venues.length > 1 ? 'max-w-4xl sm:grid-cols-2' : 'max-w-md')}>
        {venues.map((venue) => (
          <VenueCard key={`${venue.tag}-${venue.name}`} venue={venue} />
        ))}
      </Reveal>
    </Section>
  );
}

/** The program as the night's order of events: each time in a gold octagon, joined by a line with diamonds. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Section id="programa">
      <SectionTitle eyebrow="Orden de la noche" title="Así será la velada" description="De la ceremonia al último baile, momento a momento." />
      <Reveal className="mx-auto max-w-xl">
        <ol className="grid">
          {items.map((item, index) => (
            <li key={`${item.time}-${item.title}`} className="grid grid-cols-[72px_1fr] gap-5 sm:grid-cols-[88px_1fr] sm:gap-7">
              <div className="flex flex-col items-center">
                <span className="deco-octagon flex size-[72px] shrink-0 items-center justify-center bg-(--gold) p-px sm:size-[88px]">
                  <span className="deco-octagon flex size-full flex-col items-center justify-center bg-(--background)">
                    <span className="text-lg leading-none" aria-hidden="true">
                      {item.icon || '✦'}
                    </span>
                    <span className="mt-1 text-xs font-semibold tracking-wider text-(--primary) tabular-nums sm:text-sm">{item.time}</span>
                  </span>
                </span>
                {index < items.length - 1 && (
                  <span className="relative my-2 w-px flex-1 bg-(--gold)/40" aria-hidden="true">
                    <span className="absolute top-1/2 left-1/2 size-2 -translate-1/2 rotate-45 bg-(--gold)/70" />
                  </span>
                )}
              </div>
              <div className={cn('pt-4 sm:pt-6', index < items.length - 1 && 'pb-10')}>
                <h3 className="font-poiret text-[26px] leading-tight">{item.title}</h3>
                {item.description && <p className="mt-2 text-sm leading-relaxed text-(--muted-foreground)">{item.description}</p>}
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

/** Two coupes clinking over four gold diamonds that count down, a sunburst rising behind them. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <section className="deco-glow relative overflow-hidden border-y border-(--border) bg-(--muted) px-5 pt-16 pb-20 text-center sm:px-8">
      <Sunburst className="absolute bottom-0 left-1/2 w-[min(760px,140vw)] -translate-x-1/2 opacity-20" />
      <Sparkles />
      <Reveal className="relative mx-auto max-w-3xl">
        <Champagne className="mx-auto w-40 sm:w-48" />
        <p className={cn('mt-4', EYEBROW)}>Cuenta regresiva</p>
        <p className="mt-4 font-poiret text-[clamp(32px,5vw,48px)]">Preparen las copas</p>
        <div className="mx-auto mt-12 grid max-w-xl grid-cols-4 gap-3 sm:gap-8" role="timer" aria-label="Tiempo que falta para la boda">
          {UNITS.map((label, index) => (
            <div key={label} className="flex flex-col items-center">
              <div className="flex aspect-square w-[min(64px,15vw)] rotate-45 items-center justify-center border border-(--gold) bg-(--background) sm:w-20">
                <span className="-rotate-45 font-poiret text-[clamp(22px,5vw,34px)] leading-none tabular-nums">{String(values[index]).padStart(2, '0')}</span>
              </div>
              <span className="mt-6 text-[10px] font-semibold tracking-[0.2em] text-(--muted-foreground) uppercase sm:text-xs">{label}</span>
            </div>
          ))}
        </div>
        {venues.length > 0 && calendar.dateTime && (
          <button
            type="button"
            onClick={() => downloadEventCalendar(calendar, venues)}
            className={buttonClass('outline', 'lg', 'mt-10 border-(--gold)/50 bg-transparent text-xs tracking-[0.25em] uppercase')}
          >
            <CalendarPlus aria-hidden="true" />
            Guardar la fecha
          </button>
        )}
      </Reveal>
    </section>
  );
}

/** The photos in a grid, each with a gold frame offset behind it; every photo opens the shared lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Section id="galeria">
      <SectionTitle eyebrow="Galería" title="Retratos de nosotros" description="Algunos momentos que nos trajeron hasta esta noche." />
      <Reveal className="grid grid-cols-2 gap-5 sm:grid-cols-3 sm:gap-8">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
            className={cn(
              'group relative cursor-zoom-in text-left outline-none focus-visible:ring-[3px] focus-visible:ring-(--ring)/50',
              index === 0 && 'sm:col-span-2 sm:row-span-2',
            )}
          >
            <span className="absolute inset-0 translate-x-2 translate-y-2 border border-(--gold)/60 transition-transform duration-500 group-hover:translate-0" aria-hidden="true" />
            <span className={cn('relative block overflow-hidden bg-(--secondary)', index === 0 ? 'aspect-square sm:aspect-auto sm:h-full' : 'aspect-[4/5]')}>
              <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover grayscale-[35%] transition-[filter,transform] duration-700 group-hover:scale-105 group-hover:grayscale-0" />
              {image.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,oklch(0.17_0.03_170/0.85),transparent)] px-4 pt-10 pb-3 text-xs font-semibold tracking-[0.25em] text-(--foreground) uppercase">
                  {image.caption}
                </span>
              )}
            </span>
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

/** The attire inside a stepped frame, the reserved color as a note and the palette as gold-rimmed diamonds. */
export function DressCodeSection({ dressCode, swatches }: DressCodeSectionProps) {
  const looks = [
    { label: 'Ellos', value: dressCode?.men },
    { label: 'Ellas', value: dressCode?.women },
  ].filter((look): look is { label: string; value: string } => Boolean(look.value));

  return (
    <Section id="vestimenta" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Código de vestimenta"
        title={dressCode?.type ?? 'Vístete de gala'}
        description={dressCode?.description || 'Una noche para lucir tu mejor atuendo: brillos, terciopelo y zapatos listos para bailar.'}
      />
      <Reveal className="mx-auto grid max-w-3xl gap-6">
        {looks.length > 0 && (
          <div className="relative grid gap-8 px-8 py-12 sm:grid-cols-2 sm:px-12">
            <DecoFrame />
            {looks.map((look) => (
              <div key={look.label} className="text-center">
                <p className={EYEBROW}>{look.label}</p>
                <p className="mt-3 font-poiret text-[28px] leading-tight">{look.value}</p>
              </div>
            ))}
          </div>
        )}
        {dressCode?.reservedColor && (
          <p role="note" className="flex gap-3 border border-(--gold)/40 bg-(--accent) p-4 text-sm leading-relaxed text-(--accent-foreground)">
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
            <p className="text-xs font-semibold tracking-[0.3em] text-(--muted-foreground) uppercase">Tonos que nos encantaría ver</p>
            <ul className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-6">
              {swatches.map((swatch) => (
                <li key={`${swatch.hex}-${swatch.label}`} className="flex w-20 flex-col items-center gap-4 text-center text-xs">
                  <span className="size-11 rotate-45 border-2 border-(--gold) shadow-md" style={{ backgroundColor: swatch.hex }} aria-hidden="true" />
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

/** The last toast: a sunburst rising, the coupes clinking, the closing words and the names. */
export function Footer({ names, dateLabel, closingMessage, tagline }: FooterProps) {
  const conviteUrl = useConviteUrl();

  return (
    <footer className="ui-dark deco-glow relative overflow-hidden px-5 pt-20 pb-28 text-center">
      <Sunburst className="absolute bottom-0 left-1/2 w-[min(700px,140vw)] -translate-x-1/2 opacity-15" />
      <Champagne className="relative mx-auto w-36" />
      <p className="relative mx-auto mt-6 max-w-md text-lg leading-relaxed text-pretty">
        {closingMessage || 'Gracias por ser parte de nuestra historia. Guarda energía: esta noche se baila hasta que se apaguen las luces.'}
      </p>
      <p className="relative mt-8 font-poiret text-5xl sm:text-6xl">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </p>
      {dateLabel && <p className="relative mt-4 text-sm tracking-[0.35em] text-(--muted-foreground) tabular-nums">{dateLabel}</p>}
      {tagline && <p className="relative mx-auto mt-4 max-w-sm text-sm text-pretty text-(--muted-foreground)">{tagline}</p>}
      <DecoDivider className="relative mx-auto mt-12 w-40" />
      <p className="relative mt-6 text-xs text-(--muted-foreground)">Hecho con cariño en</p>
      <Link href={conviteUrl} className="relative mx-auto mt-2 block w-fit">
        <img src={logoHorizontal} alt="Convite" className="h-7 opacity-60 brightness-0 invert" />
      </Link>
    </footer>
  );
}
