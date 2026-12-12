import { useRef, useState, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { CalendarPlus, ChevronLeft, ChevronRight, MapPin, Navigation, TriangleAlert } from 'lucide-react';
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
import { HorizonSun, NightSky, Pampas, SunMark } from './AtardecerArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-playfair font-normal italic';
/** The small uppercase eyebrow in terracotta. */
export const EYEBROW = 'text-xs font-bold tracking-[0.3em] text-(--primary) uppercase';

/** The "&" between the names, in Playfair italics. */
export function Ampersand({ className }: { className?: string }) {
  return <span className={cn('font-playfair font-normal italic', className)}>&amp;</span>;
}

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  centered?: boolean;
}

/** A small sun and an eyebrow, a Playfair italic title and a muted lead; centered or on the left. */
export function SectionTitle({ eyebrow, title, description, centered = true }: SectionTitleProps) {
  return (
    <Reveal className={cn('mb-12 max-w-2xl sm:mb-16', centered && 'mx-auto text-center')}>
      <p className={cn('flex items-center gap-2', centered && 'justify-center', EYEBROW)}>
        <SunMark className="size-5" />
        {eyebrow}
      </p>
      <h2 className="mt-4 font-playfair text-[clamp(36px,6vw,58px)] leading-[1.04] text-balance italic">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

const DEFAULT_MESSAGE =
  'Nos enamoramos viendo atardeceres desde la azotea, con un café en la mano y planes que no cabían en el cielo. Ahora queremos ver el más bonito de todos a tu lado, el día en que nos digamos que sí.';

/** The couple's words as a big quote with a terracotta rule, and the families who bless them. */
export function StorySection({ message, families }: { message: string | null; families: string }) {
  return (
    <Section id="historia">
      <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <Reveal>
          <p className={EYEBROW}>Nuestra historia</p>
          <p className="mt-4 font-playfair text-[clamp(30px,4.5vw,46px)] leading-[1.05] italic">La hora dorada de nuestra vida</p>
          {families && (
            <div className="mt-8">
              <p className="text-sm font-semibold text-(--muted-foreground)">Con la bendición de</p>
              <p className="mt-1 text-lg font-semibold">{families}</p>
            </div>
          )}
        </Reveal>
        <Reveal className="border-l-2 border-(--primary) pl-6 sm:pl-10">
          <p className="font-playfair text-[clamp(22px,3vw,30px)] leading-snug text-pretty">{message || DEFAULT_MESSAGE}</p>
        </Reveal>
      </div>
    </Section>
  );
}

interface FamilySectionProps {
  parents: HonorGroup[];
  godparents: HonorGroup[];
}

/** Each family under a rising half sun, and the godparents in a list with sun marks. */
export function FamilySection({ parents, godparents }: FamilySectionProps) {
  return (
    <Section id="familia" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Nuestras familias"
        title="Quienes nos dieron la luz"
        description="Gracias a ellos sabemos lo que es querer con calma y para siempre. Hoy sus caminos se encuentran en el nuestro."
      />
      <Reveal className={cn('mx-auto grid gap-6', parents.length > 1 ? 'max-w-3xl sm:grid-cols-2' : 'max-w-sm')}>
        {parents.map((group, index) => (
          <Card key={`${index}-${group.role}`} className="overflow-hidden px-6 pt-0 pb-9 text-center">
            <HorizonSun className="mx-auto -mt-1 w-32 text-(--sun)" />
            <p className={cn('mt-5', EYEBROW)}>{group.role}</p>
            <div className="mt-4 grid gap-1">
              {group.names.map((name) => (
                <p key={name} className="font-playfair text-[clamp(22px,3vw,27px)] leading-tight text-balance italic">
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
                <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-(--primary) uppercase">
                  <SunMark className="size-4" />
                  {group.role}
                </p>
                <p className="font-playfair text-lg italic">{group.names.join(' y ')}</p>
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
        {venue.image && <div className="absolute inset-0 bg-[linear-gradient(to_top,oklch(0.25_0.05_330/0.75),transparent_60%)]" aria-hidden="true" />}
        <div className={cn('absolute bottom-4 left-5', !venue.image && 'hidden')}>
          <p className="font-playfair text-5xl text-white italic tabular-nums">{venue.time}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className={EYEBROW}>
          <span aria-hidden="true">{venue.icon}</span> {venue.tag}
        </p>
        <h3 className="mt-2 font-playfair text-[28px] leading-tight italic">{venue.name}</h3>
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

/** The venues as cards whose photo carries the time in big Playfair italics. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares">
      <SectionTitle eyebrow="Dónde nos vemos" title="Ceremonia y celebración" description="Toca «Cómo llegar» y la ruta se abre en tu teléfono." />
      <Reveal className={cn('mx-auto grid gap-6', venues.length > 1 ? 'max-w-4xl sm:grid-cols-2' : 'max-w-md')}>
        {venues.map((venue) => (
          <VenueCard key={`${venue.tag}-${venue.name}`} venue={venue} />
        ))}
      </Reveal>
    </Section>
  );
}

/** The program along a line that goes from the sun's gold to the night's plum: the time in italics, then the moment. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Section id="programa" className="bg-(--muted)">
      <SectionTitle eyebrow="El programa" title="De la hora dorada a la noche" description="Así irá cayendo el sol mientras celebramos." />
      <Reveal className="mx-auto max-w-2xl">
        <ol className="relative grid gap-8">
          <span
            className="absolute top-3 bottom-3 left-[94px] w-0.5 rounded-full bg-[linear-gradient(var(--sun),var(--primary),var(--dark-from))] sm:left-[126px]"
            aria-hidden="true"
          />
          {items.map((item) => (
            <li key={`${item.time}-${item.title}`} className="relative grid grid-cols-[80px_1fr] gap-7 sm:grid-cols-[110px_1fr] sm:gap-9">
              <p className="pt-0.5 text-right font-playfair text-2xl italic tabular-nums sm:text-3xl">{item.time}</p>
              <span className="absolute top-2.5 left-[89px] size-3 rounded-full bg-(--primary) ring-4 ring-(--muted) sm:left-[121px]" aria-hidden="true" />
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

/** A band in the sunset's gradient: a half sun whose rays turn on the horizon, over the countdown. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <section className="px-5 py-6 sm:px-8">
      <Reveal className="ata-sunset relative mx-auto max-w-5xl overflow-hidden rounded-[calc(var(--radius)+16px)] px-6 pt-10 pb-12 text-center text-white sm:px-12">
        <HorizonSun className="mx-auto w-56 text-(--sun) sm:w-72" />
        <p className="mt-6 text-xs font-bold tracking-[0.3em] uppercase opacity-85">Cuenta regresiva</p>
        <p className="mt-2 font-playfair text-[clamp(30px,5vw,46px)] italic">Faltan pocos atardeceres</p>
        <div className="mx-auto mt-8 grid max-w-xl grid-cols-4 divide-x divide-white/25" role="timer" aria-label="Tiempo que falta para la boda">
          {UNITS.map((label, index) => (
            <div key={label} className="px-1">
              <p className="font-playfair text-[clamp(34px,7vw,60px)] leading-none tabular-nums">{String(values[index]).padStart(2, '0')}</p>
              <p className="mt-2 text-[11px] font-bold tracking-[0.15em] uppercase opacity-80">{label}</p>
            </div>
          ))}
        </div>
        {venues.length > 0 && calendar.dateTime && (
          <button
            type="button"
            onClick={() => downloadEventCalendar(calendar, venues)}
            className={buttonClass('outline', 'lg', 'mt-9 rounded-full border-white/40 bg-transparent text-white hover:bg-white/10')}
          >
            <CalendarPlus aria-hidden="true" />
            Guardar la fecha
          </button>
        )}
      </Reveal>
    </section>
  );
}

/** The photos on a strip that scrolls sideways (snapping), with arrows; every photo opens the shared lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) => stripRef.current?.scrollBy({ left: direction * stripRef.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section id="galeria" className="scroll-mt-16 overflow-hidden py-20 sm:py-28">
      <div className="mx-auto flex max-w-5xl items-end justify-between gap-6 px-5 sm:px-8">
        <SectionTitle eyebrow="Nuestro álbum" title="Instantes de luz" description="Algunos momentos que nos trajeron hasta aquí." centered={false} />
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
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-4 [scrollbar-width:none] sm:gap-6 sm:px-[max(2rem,calc((100vw-64rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
            className="group relative aspect-[3/4] w-[min(260px,72vw)] shrink-0 cursor-zoom-in snap-start overflow-hidden rounded-(--radius) bg-(--secondary) outline-none focus-visible:ring-[3px] focus-visible:ring-(--ring)/50 sm:w-72"
          >
            <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover transition-[transform,filter] duration-700 group-hover:scale-105 group-hover:sepia-[0.25]" />
            {image.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,oklch(0.25_0.05_330/0.8),transparent)] px-4 pt-10 pb-4 text-left font-playfair text-xl text-white italic">
                {image.caption}
              </span>
            )}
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

/** The attire on a card, the reserved color as a note and the palette as one strip, like the bands of the sky. */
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
        description={dressCode?.description || 'Telas que se muevan con el viento y tonos cálidos, como el cielo a esa hora.'}
      />
      <Reveal className="mx-auto grid max-w-3xl gap-5">
        {looks.length > 0 && (
          <div className={cn('grid gap-4', looks.length > 1 && 'sm:grid-cols-2')}>
            {looks.map((look) => (
              <Card key={look.label} className="p-6 text-center">
                <p className={EYEBROW}>{look.label}</p>
                <p className="mt-2 font-playfair text-2xl italic">{look.value}</p>
              </Card>
            ))}
          </div>
        )}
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
          <div className="mt-4">
            <p className="text-center text-sm font-bold text-(--muted-foreground)">Tonos que nos encantaría ver</p>
            <ul className="mt-5 flex overflow-hidden rounded-(--radius) shadow-md">
              {swatches.map((swatch) => (
                <li key={`${swatch.hex}-${swatch.label}`} className="h-20 flex-1" style={{ backgroundColor: swatch.hex }} title={swatch.label} />
              ))}
            </ul>
            <ul className="mt-2 flex">
              {swatches.map((swatch) => (
                <li key={`${swatch.hex}-${swatch.label}`} className="flex-1 px-0.5 text-center text-[11px] leading-tight font-semibold text-(--muted-foreground)">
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

/** Night falls: stars twinkle over the closing words and the names, between two dark tufts of pampas. */
export function Footer({ names, dateLabel, closingMessage, tagline }: FooterProps) {
  const conviteUrl = useConviteUrl();

  return (
    <footer className="ui-dark relative overflow-hidden px-5 pt-24 pb-28 text-center">
      <NightSky />
      <Pampas className="absolute -bottom-2 -left-4 w-28 opacity-80" />
      <Pampas className="absolute -right-4 -bottom-2 w-24 -scale-x-100 opacity-80" wait={-2} />
      <p className="relative mx-auto max-w-md text-lg leading-relaxed text-pretty">
        {closingMessage || 'Y cuando se ponga el sol, que empiece la fiesta. Gracias por acompañarnos hasta que salgan las estrellas.'}
      </p>
      <p className="relative mt-8 font-playfair text-5xl italic sm:text-6xl">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </p>
      {dateLabel && <p className="relative mt-3 text-sm tracking-[0.3em] text-(--muted-foreground) tabular-nums">{dateLabel}</p>}
      {tagline && <p className="relative mx-auto mt-4 max-w-sm text-sm text-pretty text-(--muted-foreground)">{tagline}</p>}
      <div className="relative mx-auto mt-12 h-px max-w-xs bg-(--border)" />
      <p className="relative mt-6 text-xs text-(--muted-foreground)">Hecho con cariño en</p>
      <Link href={conviteUrl} className="relative mx-auto mt-2 block w-fit">
        <img src={logoHorizontal} alt="Convite" className="h-7 opacity-60 brightness-0 invert" />
      </Link>
    </footer>
  );
}
