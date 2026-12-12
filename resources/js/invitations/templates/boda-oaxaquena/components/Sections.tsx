import { useRef, useState, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { CalendarPlus, ChevronLeft, ChevronRight, MapPin, Navigation, Shirt, TriangleAlert } from 'lucide-react';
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
import { FIESTA, FLAG } from './fiesta';
import { Cohete, Fireworks, Greca, Marmota, MezcalToast, PapelPicado, Stars, Trumpet } from './OaxacaArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-yeseva font-normal';
/** The small uppercase eyebrow in rosa mexicano. */
export const EYEBROW = 'text-xs font-bold tracking-[0.3em] text-(--primary) uppercase';

/** The "&" between the names, in Sansita Swashed. */
export function Ampersand({ className }: { className?: string }) {
  return <span className={cn('font-sansita font-bold', className)}>&amp;</span>;
}

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  centered?: boolean;
}

/** A little cohete bursting and an eyebrow, a Yeseva One title and a muted lead; centered or on the left. */
export function SectionTitle({ eyebrow, title, description, centered = true }: SectionTitleProps) {
  return (
    <Reveal className={cn('mb-12 max-w-2xl sm:mb-16', centered && 'mx-auto text-center')}>
      <p className={cn('flex items-center gap-2', centered && 'justify-center', EYEBROW)}>
        <Cohete className="size-5 text-(--marigold)" />
        {eyebrow}
      </p>
      <h2 className="mt-4 font-yeseva text-[clamp(32px,5.6vw,54px)] leading-[1.08] text-balance">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

const DEFAULT_MESSAGE =
  'Nos conocimos entre mezcal y música de banda, y desde entonces no hemos dejado de bailar juntos. Ahora queremos celebrarlo como se hace en Oaxaca: con calenda, marmotas, cohetes y toda la gente que queremos.';

interface StorySectionProps {
  message: string | null;
  families: string;
  photoUrl: string | null;
}

/** The couple's photo in a rosa frame edged with the fret of Mitla, beside their words and the families who bless them. */
export function StorySection({ message, families, photoUrl }: StorySectionProps) {
  return (
    <Section id="historia">
      <div className={cn('grid items-center gap-12', photoUrl && 'md:grid-cols-[0.85fr_1.15fr] md:gap-16')}>
        {photoUrl && (
          <Reveal className="mx-auto w-full max-w-xs -rotate-2 md:max-w-none">
            <div className="rounded-(--radius) bg-(--primary) p-2.5 pb-0 shadow-xl">
              <div className="aspect-[4/5] overflow-hidden rounded-[calc(var(--radius)-6px)] bg-(--secondary)">
                <img src={photoUrl} alt="" className="size-full object-cover" />
              </div>
              <Greca className="my-1.5 h-5 text-(--primary-foreground)/80" />
            </div>
          </Reveal>
        )}
        <Reveal className={cn(!photoUrl && 'mx-auto max-w-2xl text-center')}>
          <p className={EYEBROW}>Nuestra historia</p>
          <p className="mt-4 font-yeseva text-[clamp(30px,4.5vw,46px)] leading-[1.08]">Al son de la banda</p>
          <p className="mt-6 text-lg leading-relaxed text-pretty text-(--foreground-soft) sm:text-xl">{message || DEFAULT_MESSAGE}</p>
          {families && (
            <div className="mt-8">
              <p className="text-sm font-semibold text-(--muted-foreground)">Con la bendición de</p>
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

/** Each family on a card topped by a band of the fret of Mitla, and the godparents in a list with little cohetes. */
export function FamilySection({ parents, godparents }: FamilySectionProps) {
  return (
    <Section id="familia" className="bg-(--muted)">
      <SectionTitle
        eyebrow="Nuestras familias"
        title="Con la bendición de los nuestros"
        description="Ellos nos enseñaron que el amor se celebra en grande y con todo el pueblo. Hoy sus familias se vuelven una."
      />
      <Reveal className={cn('mx-auto grid gap-6', parents.length > 1 ? 'max-w-3xl sm:grid-cols-2' : 'max-w-sm')}>
        {parents.map((group, index) => (
          <Card key={`${index}-${group.role}`} className="overflow-hidden pb-9 text-center">
            <div className="px-3 py-2" style={{ backgroundColor: FIESTA[(index * 2) % FIESTA.length] }}>
              <Greca className="h-4 text-white/85" />
            </div>
            <p className={cn('mt-7 px-6', EYEBROW)}>{group.role}</p>
            <div className="mt-4 grid gap-1 px-6">
              {group.names.map((name) => (
                <p key={name} className="font-yeseva text-[clamp(21px,3vw,26px)] leading-tight text-balance">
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
                  <Cohete className="size-4" />
                  {group.role}
                </p>
                <p className="font-yeseva text-lg">{group.names.join(' y ')}</p>
              </div>
            ))}
          </Card>
        </Reveal>
      )}
    </Section>
  );
}

function VenueCard({ venue, index }: { venue: Venue; index: number }) {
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
        {venue.image && venue.time && (
          <>
            <div className="absolute inset-0 bg-[linear-gradient(to_top,oklch(0.22_0.06_285/0.7),transparent_60%)]" aria-hidden="true" />
            <p className="absolute bottom-4 left-5 font-yeseva text-4xl text-white tabular-nums">{venue.time}</p>
          </>
        )}
      </div>
      <div className="px-3 py-1.5" style={{ backgroundColor: FIESTA[(index * 2 + 1) % FIESTA.length] }}>
        <Greca className="h-3.5 text-white/85" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className={EYEBROW}>
          <span aria-hidden="true">{venue.icon}</span> {venue.tag}
        </p>
        <h3 className="mt-2 font-yeseva text-[26px] leading-tight">{venue.name}</h3>
        {!venue.image && venue.time && <p className="mt-2 text-lg font-bold tabular-nums">{venue.time}</p>}
        {venue.addressLines.length > 0 && (
          <p className="mt-3 flex gap-2 text-sm text-(--muted-foreground)">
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

/** The venues as cards with a band of the fret of Mitla, each in a fiesta color, under the photo with its time. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares">
      <SectionTitle
        eyebrow="Dónde nos vemos"
        title="Del templo a la fiesta"
        description="La calenda sale de la ceremonia y nos lleva bailando hasta la fiesta. Toca «Cómo llegar» y la ruta se abre en tu teléfono."
      />
      <Reveal className={cn('mx-auto grid gap-6', venues.length > 1 ? 'max-w-4xl sm:grid-cols-2' : 'max-w-md')}>
        {venues.map((venue, index) => (
          <VenueCard key={`${venue.tag}-${venue.name}`} venue={venue} index={index} />
        ))}
      </Reveal>
    </Section>
  );
}

/** The program along a line of fiesta-colored beads, with the band's trumpet playing at the end. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Section id="programa" className="bg-(--muted)">
      <SectionTitle eyebrow="El programa" title="Así será la fiesta" description="Con banda de viento de principio a fin: de la ceremonia a la calenda y de la calenda al baile." />
      <Reveal className="mx-auto max-w-2xl">
        <ol className="relative grid gap-8">
          <span className="absolute top-3 bottom-3 left-[94px] w-0.5 rounded-full bg-(--primary)/25 sm:left-[126px]" aria-hidden="true" />
          {items.map((item, index) => (
            <li key={`${item.time}-${item.title}`} className="relative grid grid-cols-[80px_1fr] gap-7 sm:grid-cols-[110px_1fr] sm:gap-9">
              <p className="pt-0.5 text-right font-yeseva text-2xl tabular-nums sm:text-3xl">{item.time}</p>
              <span
                className="absolute top-2 left-[88px] size-3.5 rotate-45 ring-4 ring-(--muted) sm:left-[120px]"
                style={{ backgroundColor: FIESTA[index % FIESTA.length] }}
                aria-hidden="true"
              />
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
        <Trumpet className="mx-auto mt-14 w-44" />
      </Reveal>
    </Section>
  );
}

/** A band with the Oaxacan saying about mezcal, two copitas clinking by an agave under it. */
export function MezcalSection() {
  return (
    <section className="relative overflow-hidden bg-(--secondary) px-5 pt-14 pb-12 text-center text-(--secondary-foreground) sm:px-8">
      <PapelPicado className="absolute inset-x-0 top-0 h-14 w-full sm:h-16" offset={2} />
      <Reveal className="relative mx-auto max-w-2xl pt-8">
        <p className="text-xs font-bold tracking-[0.3em] uppercase">Como dicen en Oaxaca</p>
        <p className="mt-4 font-sansita text-[clamp(30px,5.4vw,50px)] leading-[1.1] font-bold text-balance text-(--foreground)">
          Para todo mal, mezcal; para todo bien, también.
        </p>
        <MezcalToast className="mx-auto mt-8 w-64 sm:w-72" />
        <p className="mt-4 text-sm">Habrá mezcal artesanal, naranja y sal de gusano para brindar por los novios.</p>
      </Reveal>
    </section>
  );
}

const UNITS = ['Días', 'Horas', 'Minutos', 'Segundos'] as const;

const COUNTDOWN_BURSTS = [
  { x: 18, y: 50, size: 80, color: 'var(--marigold)', wait: 0 },
  { x: 50, y: 40, size: 96, color: 'var(--rosa)', wait: -1.5 },
  { x: 82, y: 54, size: 76, color: 'var(--turquesa)', wait: -3 },
];

interface CountdownSectionProps {
  targetDateTime: string;
  calendar: CalendarOccasion;
  venues: Venue[];
}

/** A night band where cohetes keep rising and bursting over the countdown. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <section className="px-5 py-6 sm:px-8">
      <Reveal className="ui-dark oax-night relative mx-auto max-w-5xl overflow-hidden rounded-[calc(var(--radius)+16px)] px-6 pt-36 pb-14 text-center sm:px-12">
        <Stars />
        <Fireworks className="bottom-auto h-36" bursts={COUNTDOWN_BURSTS} />
        <p className="relative text-xs font-bold tracking-[0.3em] text-(--primary) uppercase">Cuenta regresiva</p>
        <p className="relative mt-2 font-yeseva text-[clamp(28px,5vw,46px)]">Ya mero truenan los cohetes</p>
        <div className="relative mx-auto mt-8 grid max-w-xl grid-cols-4 divide-x divide-white/20" role="timer" aria-label="Tiempo que falta para la boda">
          {UNITS.map((label, index) => (
            <div key={label} className="px-1">
              <p className="font-yeseva text-[clamp(34px,7vw,60px)] leading-none tabular-nums">{String(values[index]).padStart(2, '0')}</p>
              <p className="mt-2 text-[11px] font-bold tracking-[0.15em] text-(--muted-foreground) uppercase">{label}</p>
            </div>
          ))}
        </div>
        {venues.length > 0 && calendar.dateTime && (
          <button
            type="button"
            onClick={() => downloadEventCalendar(calendar, venues)}
            className={buttonClass('default', 'lg', 'relative mt-9 rounded-full')}
          >
            <CalendarPlus aria-hidden="true" />
            Guardar la fecha
          </button>
        )}
      </Reveal>
    </section>
  );
}

/** The photos on a strip that scrolls sideways (snapping), each framed in a fiesta color; every one opens the lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) => stripRef.current?.scrollBy({ left: direction * stripRef.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section id="galeria" className="scroll-mt-16 overflow-hidden py-20 sm:py-28">
      <div className="mx-auto flex max-w-5xl items-end justify-between gap-6 px-5 sm:px-8">
        <SectionTitle eyebrow="Nuestro álbum" title="Recuerdos de colores" description="Algunos momentos que nos trajeron hasta aquí." centered={false} />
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
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pt-2 pb-6 [scrollbar-width:none] sm:gap-6 sm:px-[max(2rem,calc((100vw-64rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
            className="group w-[min(250px,70vw)] shrink-0 cursor-zoom-in snap-start rounded-(--radius) p-2 text-left shadow-lg outline-none focus-visible:ring-[3px] focus-visible:ring-(--ring)/50 sm:w-64"
            style={{ backgroundColor: FIESTA[index % FIESTA.length] }}
          >
            <span className="block aspect-[3/4] overflow-hidden rounded-[calc(var(--radius)-5px)] bg-(--secondary)">
              <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </span>
            {image.caption && <span className="mt-1.5 mb-0.5 block px-1 font-sansita text-lg font-bold text-white">{image.caption}</span>}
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

/** The attire on cards, a word in favor of Oaxacan clothes, the reserved color as a note and the palette as papel picado. */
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
        description={dressCode?.description || 'Ven guapo, ven guapa, y con zapatos cómodos: en la calenda se baila por las calles.'}
      />
      <Reveal className="mx-auto grid max-w-3xl gap-5">
        {looks.length > 0 && (
          <div className={cn('grid gap-4', looks.length > 1 && 'sm:grid-cols-2')}>
            {looks.map((look) => (
              <Card key={look.label} className="p-6 text-center">
                <p className={EYEBROW}>{look.label}</p>
                <p className="mt-2 font-yeseva text-2xl">{look.value}</p>
              </Card>
            ))}
          </div>
        )}
        <p className="flex gap-3 rounded-(--radius) bg-(--accent) p-4 text-sm leading-relaxed text-(--accent-foreground)">
          <Shirt className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            <span className="font-bold">Se vale lo oaxaqueño: </span>
            un huipil, una blusa bordada, un rebozo o una guayabera nos harían muy felices.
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
            <ul className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-6">
              {swatches.map((swatch, index) => (
                <li key={`${swatch.hex}-${swatch.label}`} className="flex w-16 flex-col items-center gap-2 text-center">
                  <svg viewBox="-2 -2 48 56" className="w-14 drop-shadow-sm" aria-hidden="true">
                    <path className="oax-flutter" style={{ animationDelay: `${-index * 0.4}s` }} d={FLAG} fillRule="evenodd" fill={swatch.hex} stroke="oklch(0 0 0 / 8%)" />
                  </svg>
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

interface FooterProps {
  names: [string, string];
  dateLabel: string;
  closingMessage: string | null;
  tagline: string | null;
}

/** The calenda at night: papel picado overhead, cohetes bursting and two marmotas twirling beside the names. */
export function Footer({ names, dateLabel, closingMessage, tagline }: FooterProps) {
  const conviteUrl = useConviteUrl();

  return (
    <footer className="ui-dark oax-night relative overflow-hidden px-5 pt-36 pb-24 text-center">
      <PapelPicado className="absolute inset-x-0 top-0 h-16 w-full sm:h-20" offset={4} />
      <Stars />
      <Fireworks
        className="bottom-auto h-36"
        bursts={[
          { x: 16, y: 64, size: 72, color: 'var(--rosa)', wait: -0.5 },
          { x: 84, y: 60, size: 84, color: 'var(--marigold)', wait: -2 },
          { x: 50, y: 66, size: 56, color: 'var(--turquesa)', wait: -3.2 },
        ]}
      />
      <Marmota className="absolute -bottom-6 -left-10 w-32 opacity-90 sm:left-4 sm:w-40" label="¡Vivan!" />
      <Marmota className="absolute -right-10 -bottom-10 w-28 opacity-90 sm:right-4 sm:w-36" label="¡Salud!" wait={-1.1} />
      <p className="relative mx-auto max-w-md text-lg leading-relaxed text-pretty">
        {closingMessage || 'Gracias por bailar con nosotros por las calles. Que truenen los cohetes, que suene la banda y que vivan los novios.'}
      </p>
      <p className="relative mt-8 font-sansita text-5xl font-bold sm:text-6xl">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </p>
      {dateLabel && <p className="relative mt-4 text-sm tracking-[0.3em] text-(--muted-foreground) tabular-nums">{dateLabel}</p>}
      {tagline && <p className="relative mx-auto mt-4 max-w-sm text-sm text-pretty text-(--muted-foreground)">{tagline}</p>}
      <Greca className="relative mx-auto mt-12 h-4 max-w-xs text-(--primary)/50" />
      <p className="relative mt-6 text-xs text-(--muted-foreground)">Hecho con cariño en</p>
      <Link href={conviteUrl} className="relative mx-auto mt-2 block w-fit">
        <img src={logoHorizontal} alt="Convite" className="h-7 opacity-60 brightness-0 invert" />
      </Link>
    </footer>
  );
}
