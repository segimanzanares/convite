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
import { useScrollReveal } from '../../../hooks/useScrollReveal';
import type { ColorSwatchData, DressCodeData, GalleryImage, ProgramItem, Venue } from '../../../types/wedding';
import { downloadEventCalendar, type CalendarOccasion } from '../../../utils/calendar';
import { Branch, Sprig, Sprout, Wreath } from './BotanicaArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-gilda font-normal';
/** The small uppercase eyebrow in sage. */
export const EYEBROW = 'text-xs font-semibold tracking-[0.3em] text-(--primary) uppercase';

/** The "&" between the names, in Gilda Display. */
export function Ampersand({ className }: { className?: string }) {
  return <span className={cn('font-gilda font-normal', className)}>&amp;</span>;
}

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
}

/** An eyebrow, a Gilda Display title, a sprig of eucalyptus and a muted lead, centered. */
export function SectionTitle({ eyebrow, title, description }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      <p className={EYEBROW}>{eyebrow}</p>
      <h2 className="mt-4 font-gilda text-[clamp(34px,5.5vw,52px)] leading-[1.08] text-balance">{title}</h2>
      <Sprig className="mx-auto mt-5 w-24" />
      {description && <p className="mt-5 text-base leading-relaxed text-pretty text-(--muted-foreground) sm:text-lg">{description}</p>}
    </Reveal>
  );
}

const DEFAULT_MESSAGE =
  'Nuestra historia empezó como una semilla pequeña: una plática que no queríamos terminar. La cuidamos con risas, viajes y muchos domingos juntos, y hoy florece en el día más especial de nuestras vidas. Nos encantaría que estuvieras ahí para verla crecer.';

/** The couple's words between two branches, and the families who bless them. */
export function StorySection({ message, families }: { message: string | null; families: string }) {
  return (
    <section id="historia" className="relative scroll-mt-4 overflow-hidden px-5 py-24 sm:px-8 sm:py-32">
      <Branch className="absolute top-10 -left-14 w-24 rotate-[28deg] opacity-80 max-sm:hidden" />
      <Branch className="absolute -right-14 bottom-6 w-24 rotate-[208deg] opacity-80 max-sm:hidden" wait={-4} />
      <Reveal className="relative mx-auto max-w-2xl text-center">
        <p className={EYEBROW}>Nuestra historia</p>
        <p className="mt-8 font-gilda text-[clamp(24px,3.6vw,34px)] leading-snug text-balance">
          <span className="text-(--bloom)">“</span>
          {message || DEFAULT_MESSAGE}
          <span className="text-(--bloom)">”</span>
        </p>
        {families && (
          <div className="mt-10">
            <Sprig className="mx-auto w-20" />
            <p className="mt-4 text-sm font-medium text-(--muted-foreground)">Con la bendición de</p>
            <p className="mt-1 font-gilda text-xl">{families}</p>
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

/** Each family under an arched leaf-green window, and the godparents as pressed-flower labels below. */
export function FamilySection({ parents, godparents }: FamilySectionProps) {
  return (
    <Section id="familia" className="bot-paper bg-(--muted)">
      <SectionTitle
        eyebrow="Nuestras raíces"
        title="Las familias que nos vieron crecer"
        description="De ellos aprendimos a cuidar lo que se quiere. Hoy sus dos árboles se vuelven uno solo."
      />
      <Reveal className={cn('mx-auto grid gap-6', parents.length > 1 ? 'max-w-3xl sm:grid-cols-2' : 'max-w-sm')}>
        {parents.map((group, index) => (
          <Card key={`${index}-${group.role}`} className="bot-arch flex flex-col items-center px-6 pt-14 pb-10 text-center">
            <Sprig className="w-20" />
            <p className="mt-5 text-xs font-semibold tracking-[0.25em] text-(--primary) uppercase">{group.role}</p>
            <div className="mt-4 grid gap-1.5">
              {group.names.map((name) => (
                <p key={name} className="font-gilda text-[clamp(22px,3vw,26px)] leading-tight text-balance">
                  {name}
                </p>
              ))}
            </div>
          </Card>
        ))}
      </Reveal>

      {godparents.length > 0 && (
        <Reveal className="mx-auto mt-14 max-w-4xl">
          <p className="text-center text-sm font-semibold text-(--muted-foreground)">Y nos acompañan como padrinos</p>
          <ul className="mt-6 flex flex-wrap justify-center gap-3">
            {godparents.map((group, index) => (
              <li
                key={`${index}-${group.role}`}
                className="rounded-(--radius) border border-dashed border-(--leaf-light) bg-(--card) px-5 py-4 text-center sm:min-w-56"
              >
                <p className="text-[11px] font-semibold tracking-[0.2em] text-(--accent-foreground) uppercase">{group.role}</p>
                <p className="mt-1.5 font-medium">{group.names.join(' y ')}</p>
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
    <Card className="flex flex-col overflow-hidden p-3">
      <div className="bot-arch relative aspect-[4/3] overflow-hidden bg-(--secondary)">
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
          <div className="flex size-full items-center justify-center text-6xl" aria-hidden="true">
            {venue.icon || '🌿'}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col px-4 pt-6 pb-4 text-center">
        <p className={EYEBROW}>{venue.tag}</p>
        <h3 className="mt-3 font-gilda text-[28px] leading-tight">{venue.name}</h3>
        {venue.time && (
          <p className="mt-4 inline-flex items-center justify-center gap-2 text-sm font-semibold">
            <Clock className="size-4 text-(--primary)" aria-hidden="true" />
            {venue.time}
          </p>
        )}
        {venue.addressLines.length > 0 && (
          <p className="mt-2 flex justify-center gap-2 text-sm text-(--muted-foreground)">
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
            className={buttonClass('outline', 'default', 'mx-auto mt-auto rounded-full max-sm:mt-6 sm:mt-7')}
          >
            <Navigation aria-hidden="true" />
            Cómo llegar
          </a>
        )}
      </div>
    </Card>
  );
}

/** The venues as cards whose photo sits in an arched greenhouse window. */
export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares">
      <SectionTitle eyebrow="Dónde florece todo" title="Ceremonia y celebración" description="Toca «Cómo llegar» y la ruta se abre en tu teléfono." />
      <Reveal className={cn('mx-auto grid gap-6', venues.length > 1 ? 'max-w-4xl sm:grid-cols-2' : 'max-w-md')}>
        {venues.map((venue) => (
          <VenueCard key={`${venue.tag}-${venue.name}`} venue={venue} />
        ))}
      </Reveal>
    </Section>
  );
}

/**
 * The program along a vine that draws itself down as it scrolls into view: each moment hangs from it as a leaf, left
 * and right in turn on wide screens.
 */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  const { ref, isVisible } = useScrollReveal<HTMLOListElement>(0.1);

  return (
    <Section id="programa" className="bg-(--muted)">
      <SectionTitle eyebrow="El programa" title="Así crecerá nuestro día" description="Un momento tras otro, para que no te pierdas ninguno." />
      <ol ref={ref} className={cn('relative mx-auto grid max-w-3xl gap-6 sm:gap-4', isVisible && 'is-visible')}>
        <span className="bot-vine absolute top-0 bottom-0 left-6 w-0.5 rounded-full bg-(--leaf-light) sm:left-1/2 sm:-ml-px" aria-hidden="true" />
        {items.map((item, index) => (
          <li
            key={`${item.time}-${item.title}`}
            className={cn('relative grid grid-cols-[48px_1fr] items-center gap-4 sm:grid-cols-[1fr_56px_1fr] sm:gap-6')}
          >
            <span
              className="relative z-10 flex size-12 items-center justify-center rounded-full border-4 border-(--muted) bg-(--secondary) text-xl sm:col-start-2 sm:row-start-1 sm:size-14"
              aria-hidden="true"
            >
              {item.icon || '🌿'}
            </span>
            <Reveal className={cn('sm:row-start-1', index % 2 ? 'sm:col-start-3' : 'sm:col-start-1 sm:text-right')}>
              <Card className="p-5">
                <p className="text-sm font-semibold text-(--accent-foreground) tabular-nums">{item.time}</p>
                <h3 className="mt-1 font-gilda text-[22px] leading-tight">{item.title}</h3>
                {item.description && <p className="mt-1.5 text-sm leading-relaxed text-(--muted-foreground)">{item.description}</p>}
              </Card>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

const UNITS = ['Días', 'Horas', 'Minutos', 'Segundos'] as const;

interface CountdownSectionProps {
  targetDateTime: string;
  calendar: CalendarOccasion;
  venues: Venue[];
}

/** "Lo que sembramos ya florece": a sage band where a sprout grows out of its pot next to the countdown. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <section className="px-5 py-6 sm:px-8">
      <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-[calc(var(--radius)+16px)] bg-(--primary) px-6 py-12 text-(--primary-foreground) sm:px-12 sm:py-14">
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:gap-12">
          <Sprout className="w-24 shrink-0 sm:w-28" />
          <div className="text-center lg:text-left">
            <p className="text-xs font-semibold tracking-[0.3em] uppercase opacity-80">Cuenta regresiva</p>
            <p className="mt-3 font-gilda text-[clamp(28px,4vw,40px)] leading-tight">Lo que sembramos ya está por florecer</p>
            {venues.length > 0 && calendar.dateTime && (
              <button
                type="button"
                onClick={() => downloadEventCalendar(calendar, venues)}
                className={buttonClass('outline', 'default', 'mt-6 rounded-full border-current/30 bg-transparent text-(--primary-foreground) hover:bg-white/10')}
              >
                <CalendarPlus aria-hidden="true" />
                Guardar la fecha
              </button>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:ml-auto" role="timer" aria-label="Tiempo que falta para la boda">
            {UNITS.map((label, index) => (
              <div key={label} className="flex size-[72px] flex-col items-center justify-center rounded-full border border-current/25 sm:size-24">
                <span className="font-gilda text-[28px] leading-none tabular-nums sm:text-4xl">{String(values[index]).padStart(2, '0')}</span>
                <span className="mt-1 text-[10px] font-semibold tracking-[0.15em] uppercase opacity-75">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/** The photos in arched windows of three heights; every photo opens the shared lightbox. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Section id="galeria">
      <SectionTitle eyebrow="Nuestro herbario" title="Recuerdos que guardamos" description="Algunos momentos que nos trajeron hasta aquí." />
      <Reveal className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {images.map((image, index) => (
          <figure key={image.src} className={cn('m-0', index % 3 === 1 && 'sm:mt-12')}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
              className="group bot-arch block aspect-[3/4] w-full cursor-zoom-in overflow-hidden border-4 border-(--card) bg-(--secondary) shadow-md outline-none focus-visible:ring-[3px] focus-visible:ring-(--ring)/50"
            >
              <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </button>
            {image.caption && <figcaption className="mt-3 text-center font-gilda text-lg text-(--muted-foreground)">{image.caption}</figcaption>}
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

interface DressCodeSectionProps {
  dressCode: DressCodeData | null;
  swatches: ColorSwatchData[];
}

/** The attire on a card, the reserved color as a note and the palette as leaves of color. */
export function DressCodeSection({ dressCode, swatches }: DressCodeSectionProps) {
  const looks = [
    { label: 'Ellos', value: dressCode?.men },
    { label: 'Ellas', value: dressCode?.women },
  ].filter((look): look is { label: string; value: string } => Boolean(look.value));

  return (
    <Section id="vestimenta" className="bot-paper bg-(--muted)">
      <SectionTitle
        eyebrow="Qué ponerte"
        title={dressCode?.type ?? 'Código de vestimenta'}
        description={dressCode?.description || 'Será una celebración entre jardines: elige algo fresco y zapatos cómodos para el pasto.'}
      />
      <Reveal className="mx-auto grid max-w-3xl gap-5">
        {looks.length > 0 && (
          <div className={cn('grid gap-4', looks.length > 1 && 'sm:grid-cols-2')}>
            {looks.map((look) => (
              <Card key={look.label} className="flex items-center gap-4 p-5">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-(--secondary) text-(--secondary-foreground)">
                  <Shirt className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-(--muted-foreground) uppercase">{look.label}</p>
                  <p className="mt-0.5 font-gilda text-xl">{look.value}</p>
                </div>
              </Card>
            ))}
          </div>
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
            <ul className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-5">
              {swatches.map((swatch) => (
                <li key={`${swatch.hex}-${swatch.label}`} className="flex w-20 flex-col items-center gap-2 text-center text-xs font-medium">
                  <span
                    className="size-14 rounded-[0_100%_0_100%] border border-(--border) shadow-sm"
                    style={{ backgroundColor: swatch.hex }}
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

/** The forest at dusk: the wreath around the initials, the closing words, the names and the date. */
export function Footer({ names, dateLabel, closingMessage, tagline }: FooterProps) {
  const conviteUrl = useConviteUrl();

  return (
    <footer className="ui-dark relative overflow-hidden px-5 pt-20 pb-28 text-center">
      <Branch className="absolute -bottom-8 -left-10 w-28 rotate-[20deg] opacity-60" />
      <Branch className="absolute -right-10 -bottom-8 w-28 -rotate-[20deg] opacity-60" wait={-3} />
      <Wreath className="mx-auto size-40">
        <span className="font-gilda text-4xl text-(--primary)">
          {names[0].charAt(0)}
          <Ampersand className="mx-0.5 text-xl" />
          {names[1].charAt(0)}
        </span>
      </Wreath>
      <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-pretty">
        {closingMessage || 'Gracias por ser parte del jardín que nos vio crecer. Te esperamos para celebrar entre flores.'}
      </p>
      <p className="mt-8 font-gilda text-4xl sm:text-5xl">
        {names[0]} <Ampersand className="text-(--primary)" /> {names[1]}
      </p>
      {dateLabel && <p className="mt-3 text-sm tracking-[0.3em] text-(--muted-foreground) tabular-nums">{dateLabel}</p>}
      {tagline && <p className="mx-auto mt-4 max-w-sm text-sm text-pretty text-(--muted-foreground)">{tagline}</p>}
      <div className="relative mx-auto mt-12 h-px max-w-xs bg-(--border)" />
      <p className="relative mt-6 text-xs text-(--muted-foreground)">Hecho con cariño en</p>
      <Link href={conviteUrl} className="relative mx-auto mt-2 block w-fit">
        <img src={logoHorizontal} alt="Convite" className="h-7 opacity-60 brightness-0 invert" />
      </Link>
    </footer>
  );
}
