import { Fragment, useState, type CSSProperties, type ReactNode } from 'react';
import { CalendarPlus, MapPin, Navigation, TriangleAlert } from 'lucide-react';
import { SiteCredit } from '../../../components/footer/SiteCredit';
import { Lightbox } from '../../../components/gallery/Lightbox';
import { Reveal } from '../../../components/shared/Reveal';
import { Card, Section } from '../../../components/ui/primitives';
import { buttonClass, cn } from '../../../components/ui/styles';
import type { HonorGroup } from '../../../components/xv/HonorSection';
import { useCountdown } from '../../../hooks/useCountdown';
import { useScrollReveal } from '../../../hooks/useScrollReveal';
import { nameSize } from '../../../lib/nameSize';
import type { ColorSwatchData, DressCodeData, GalleryImage, ProgramItem, Venue } from '../../../types/wedding';
import { downloadEventCalendar, type CalendarOccasion } from '../../../utils/calendar';
import { CLOTHS } from './cloths';
import { Bow, ProgramThread, Seam, SewingButton, Spool, Vignette } from './HiloArt';

/** The display font of the titles, also passed to the shared sections. */
export const TITLE = 'font-syne font-bold tracking-tight';
/** The line over a title. */
export const EYEBROW = 'text-base font-semibold text-(--primary-deep)';

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  vignette?: Parameters<typeof Vignette>[0]['kind'];
}

/** A vignette sewn with the thread over a Syne title and its lead. */
export function SectionTitle({ eyebrow, title, description, vignette }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      {vignette && <Vignette kind={vignette} className="mx-auto mb-5 h-24 w-auto sm:h-28" />}
      <p className={EYEBROW}>{eyebrow}</p>
      <h2 className={cn('mt-2 text-[clamp(34px,6.5vw,60px)] leading-[1.02] text-balance', TITLE)}>{title}</h2>
      {description && <p className="mt-4 text-lg leading-relaxed text-pretty text-(--foreground-soft)">{description}</p>}
    </Reveal>
  );
}

/** A full-width band of cloth, its top and bottom edges cut with pinking shears. */
function Cloth({ id, tone, children }: { id: string; tone: string; children: ReactNode }) {
  return (
    <div className="relative" style={{ backgroundColor: tone }}>
      <div className="hil-pinked absolute inset-x-0 -top-[9px] rotate-180" style={{ color: tone }} aria-hidden="true" />
      <Section id={id}>{children}</Section>
      <div className="hil-pinked absolute inset-x-0 -bottom-[9px] z-10" style={{ color: tone }} aria-hidden="true" />
    </div>
  );
}

const DEFAULT_MESSAGE =
  'Dicen que un hilo rojo une a quienes están destinados a encontrarse. El nuestro se enredó, dio mil vueltas y hasta se nos perdió un rato, pero nunca se rompió. Ahora queremos hacerle el nudo más bonito, y que tú estés ahí para verlo.';

interface StorySectionProps {
  message: string | null;
  families: string;
  photoUrl: string | null;
}

/** The couple's photo as a patch sewn to the page, beside their words. */
export function StorySection({ message, families, photoUrl }: StorySectionProps) {
  return (
    <>
      <Seam kind="loop" />
      <Section id="historia">
        <div className={cn('grid items-center gap-12', photoUrl && 'md:grid-cols-2 md:gap-16')}>
          {photoUrl && (
            <Reveal className="mx-auto w-full max-w-sm px-3 md:px-0">
              <div className="hil-patch -rotate-2 rounded-(--radius) shadow-xl" style={{ '--stitch': 'white' } as CSSProperties}>
                <img src={photoUrl} alt="" className="aspect-[4/5] w-full rounded-(--radius) object-cover" />
                <SewingButton cloth={3} className="absolute -right-5 -bottom-6 z-10 size-20 drop-shadow-md" />
                <SewingButton cloth={1} className="absolute -top-5 -left-4 z-10 size-14 drop-shadow-md" />
              </div>
            </Reveal>
          )}
          <Reveal className={cn(!photoUrl && 'mx-auto max-w-2xl text-center')}>
            <p className={EYEBROW}>Nuestra historia</p>
            <h2 className={cn('mt-2 text-[clamp(36px,6vw,60px)] leading-[1] text-balance', TITLE)}>Dos puntas del mismo hilo</h2>
            <p className="mt-6 text-lg leading-relaxed text-pretty text-(--foreground-soft) sm:text-xl">{message || DEFAULT_MESSAGE}</p>
            {families && (
              <p className="mt-8 text-lg">
                Te invitamos con el cariño de <span className="font-semibold">{families}</span>
              </p>
            )}
          </Reveal>
        </div>
      </Section>
    </>
  );
}

interface FamilySectionProps {
  parents: HonorGroup[];
  godparents: HonorGroup[];
}

/** The parents on cloth patches, and the godparents as labels held by a button. */
export function FamilySection({ parents, godparents }: FamilySectionProps) {
  return (
    <Cloth id="familia" tone="var(--muted)">
      <SectionTitle
        vignette="house"
        eyebrow="Nuestras familias"
        title="De aquí viene la hebra"
        description="Ellos dieron las primeras puntadas: nos enseñaron a cuidar, a remendar y a no soltar."
      />
      <Reveal className={cn('mx-auto grid gap-6', parents.length > 1 ? 'max-w-3xl sm:grid-cols-2' : 'max-w-md')}>
        {parents.map((group, index) => (
          <div key={`${index}-${group.role}`} className={cn('hil-patch rounded-(--radius) bg-(--card) px-8 py-11 text-center shadow-md', index % 2 ? 'sm:rotate-1' : 'sm:-rotate-1')}>
            <p className={EYEBROW}>{group.role}</p>
            <div className="mt-3 grid gap-2">
              {group.names.map((name) => (
                <p key={name} className={cn('text-[clamp(20px,3vw,25px)] leading-tight text-balance', TITLE)}>
                  {name}
                </p>
              ))}
            </div>
          </div>
        ))}
      </Reveal>
      {godparents.length > 0 && (
        <Reveal className="mx-auto mt-16 max-w-4xl">
          <p className={cn('text-center text-2xl sm:text-3xl', TITLE)}>Y quienes refuerzan la costura</p>
          <ul className="mt-8 flex flex-wrap justify-center gap-4">
            {godparents.map((group, index) => (
              <li key={`${index}-${group.role}`} className="flex w-full items-center gap-4 rounded-full bg-(--card) py-3 pr-8 pl-3 shadow-sm sm:w-auto">
                <SewingButton cloth={index} className="size-14 shrink-0" />
                <span>
                  <span className="block text-sm text-(--muted-foreground)">{group.role}</span>
                  <span className="block font-semibold">{group.names.join(' y ')}</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </Cloth>
  );
}

function VenueCard({ venue }: { venue: Venue }) {
  return (
    <Card className="flex flex-col overflow-hidden border-none shadow-lg">
      {(venue.image || venue.mapEmbedUrl) && (
        <div className="relative aspect-[4/3] bg-(--accent)">
          {venue.image ? (
            <img src={venue.image} alt={venue.imageAlt ?? venue.name} loading="lazy" className="absolute inset-0 size-full object-cover" />
          ) : (
            <iframe
              src={venue.mapEmbedUrl ?? undefined}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              title={venue.mapTitle}
              className="absolute inset-0 size-full border-0"
            />
          )}
          <div className="hil-pinked absolute inset-x-0 -bottom-px rotate-180 text-(--card)" aria-hidden="true" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-7">
        <p className={EYEBROW}>
          <span aria-hidden="true">{venue.icon}</span> {venue.tag}
        </p>
        <h3 className={cn('mt-2 text-[28px] leading-tight', TITLE)}>{venue.name}</h3>
        {venue.time && <p className="mt-2 text-xl font-semibold tabular-nums">{venue.time}</p>}
        {venue.addressLines.length > 0 && (
          <p className="mt-3 flex gap-2 text-(--muted-foreground)">
            <MapPin className="mt-1 size-4 shrink-0 text-(--primary)" aria-hidden="true" />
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
          <div className="mt-auto pt-6">
            <a href={venue.directionsUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('default', 'default', 'rounded-full px-6')}>
              <Navigation aria-hidden="true" />
              Cómo llegar
            </a>
          </div>
        )}
      </div>
    </Card>
  );
}

export function VenuesSection({ venues }: { venues: Venue[] }) {
  return (
    <Section id="lugares">
      <SectionTitle
        vignette="pin"
        eyebrow="Dónde es"
        title="Sigue el hilo hasta aquí"
        description="Toca «Cómo llegar» y el mapa te trae sin enredos."
      />
      <Reveal className={cn('mx-auto grid gap-7', venues.length > 1 ? 'max-w-4xl sm:grid-cols-2' : 'max-w-md')}>
        {venues.map((venue) => (
          <VenueCard key={`${venue.tag}-${venue.name}`} venue={venue} />
        ))}
      </Reveal>
    </Section>
  );
}

function ProgramStep({ item, index, isLast }: { item: ProgramItem; index: number; isLast: boolean }) {
  const { ref, isVisible } = useScrollReveal<HTMLLIElement>(0.4);

  return (
    <li ref={ref} className={cn('relative grid grid-cols-[72px_1fr] gap-5 sm:grid-cols-[104px_1fr] sm:gap-8', !isLast && 'pb-14', isVisible && 'is-sewn')}>
      {!isLast && (
        <div className="absolute top-9 bottom-[-36px] left-0 w-[72px] sm:top-[52px] sm:-bottom-[52px] sm:w-[104px]" aria-hidden="true">
          <ProgramThread flipped={index % 2 === 1} />
        </div>
      )}
      <span className="relative flex size-[72px] items-center justify-center sm:size-[104px]" aria-hidden="true">
        <SewingButton cloth={index} holes={!item.icon} className="absolute inset-0 size-full drop-shadow-md" />
        {item.icon && <span className="relative text-3xl sm:text-[42px]">{item.icon}</span>}
      </span>
      <div className="self-center">
        <p className="text-lg font-semibold text-(--primary-deep) tabular-nums">{item.time}</p>
        <h3 className={cn('text-2xl leading-tight sm:text-3xl', TITLE)}>{item.title}</h3>
        {item.description && <p className="mt-1.5 leading-relaxed text-(--foreground-soft)">{item.description}</p>}
      </div>
    </li>
  );
}

/** The program as buttons sewn one after another: the thread between them unrolls as the visitor scrolls. */
export function ProgramSection({ items }: { items: ProgramItem[] }) {
  return (
    <Cloth id="programa" tone="var(--butter)">
      <SectionTitle vignette="toast" eyebrow="El programa" title="Puntada por puntada" description="Así se va cosiendo el día, del primer sí a la última canción." />
      <ol className="mx-auto max-w-xl">
        {items.map((item, index) => (
          <ProgramStep key={`${item.time}-${item.title}`} item={item} index={index} isLast={index === items.length - 1} />
        ))}
      </ol>
    </Cloth>
  );
}

const UNITS = ['días', 'horas', 'minutos', 'segundos'] as const;

interface CountdownSectionProps {
  targetDateTime: string;
  calendar: CalendarOccasion;
  venues: Venue[];
}

/** The time left on four buttons; each one turns a little when its number changes. */
export function CountdownSection({ targetDateTime, calendar, venues }: CountdownSectionProps) {
  const { days, hours, minutes, seconds } = useCountdown(targetDateTime);
  const values = [days, hours, minutes, seconds];

  return (
    <Section id="cuenta">
      <Reveal className="text-center">
        <p className={EYEBROW}>Cuenta regresiva</p>
        <h2 className={cn('mt-2 text-[clamp(34px,6.5vw,60px)] leading-[1.02] text-balance', TITLE)}>Falta poquito para el nudo</h2>
        <div className="mx-auto mt-12 grid max-w-md grid-cols-2 gap-5 sm:max-w-4xl sm:grid-cols-4" role="timer" aria-label="Tiempo que falta para la boda">
          {UNITS.map((label, index) => (
            <div key={label} className="relative flex aspect-square flex-col items-center justify-center">
              <div className="hil-turn absolute inset-0" style={{ '--turn': `${(values[index] % 2) * 14 - 7}deg` } as CSSProperties}>
                <SewingButton cloth={index} holes={false} className="size-full drop-shadow-md" />
              </div>
              <p className="relative text-[clamp(40px,11vw,60px)] leading-none font-bold tabular-nums">{String(values[index]).padStart(2, '0')}</p>
              <p className="relative mt-1 text-sm font-semibold sm:text-base">{label}</p>
            </div>
          ))}
        </div>
        {venues.length > 0 && calendar.dateTime && (
          <button type="button" onClick={() => downloadEventCalendar(calendar, venues)} className={buttonClass('outline', 'lg', 'mt-12 rounded-full bg-(--card) px-7 text-base')}>
            <CalendarPlus aria-hidden="true" />
            Guardar la fecha
          </button>
        )}
      </Reveal>
    </Section>
  );
}

const PRINTS = ['hil-gingham', 'hil-dots', 'hil-stripes'];

/** Every third photo takes four squares of the quilt. */
const isLarge = (index: number) => index % 3 === 0;

/** A printed cloth of the quilt. */
function Patch({ index }: { index: number }) {
  const { fill, deep } = CLOTHS[index % CLOTHS.length];

  return (
    <span className="hil-patch block aspect-square overflow-hidden rounded-(--radius)" style={{ backgroundColor: fill }} aria-hidden="true">
      <span className={cn('block size-full opacity-50', PRINTS[index % PRINTS.length])} style={{ '--print': deep } as CSSProperties} />
    </span>
  );
}

/** The photos as a quilt: large and small squares, and printed cloths between them that fill it up to whole rows. */
export function GallerySection({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const cells = images.reduce((total, _, index) => total + (isLarge(index) ? 4 : 1), 0);
  const patchCount = 4 - (cells % 4);
  // The photo each patch goes after, spread evenly
  const patchPlaces = Array.from({ length: patchCount }, (_, index) => Math.floor(((index + 1) * images.length) / (patchCount + 1)));

  return (
    <Section id="galeria" className="pt-8! sm:pt-12!">
      <SectionTitle vignette="camera" eyebrow="Nuestro álbum" title="Retazos de nosotros" description="Pedacitos de vida que, juntos, ya hacen una cobija entera." />
      <Reveal className="grid grid-flow-dense grid-cols-2 gap-2 rounded-[calc(var(--radius)+8px)] bg-(--card) p-2 shadow-xl sm:grid-cols-4 sm:gap-3 sm:p-3">
        {images.map((image, index) => (
          <Fragment key={image.src}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Ver la foto${image.caption ? `: ${image.caption}` : ` ${index + 1}`}`}
              className={cn(
                'group hil-patch aspect-square cursor-zoom-in overflow-hidden rounded-(--radius) bg-(--accent) outline-none focus-visible:ring-[4px] focus-visible:ring-(--ring)',
                isLarge(index) && 'col-span-2 row-span-2',
              )}
              style={{ '--stitch': 'rgb(255 255 255 / 0.85)' } as CSSProperties}
            >
              <img src={image.src} alt={image.alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              {image.caption && isLarge(index) && (
                <span className="absolute bottom-5 left-5 z-10 rounded-full bg-(--card) px-4 py-1.5 text-sm font-semibold text-(--foreground)">{image.caption}</span>
              )}
            </button>
            {patchPlaces.map((place, patch) => place === index && <Patch key={patch} index={patch} />)}
          </Fragment>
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

/** The attire on patches, the reserved color as a note and the palette as spools of thread. */
export function DressCodeSection({ dressCode, swatches }: DressCodeSectionProps) {
  const looks = [
    { label: 'Ellos', value: dressCode?.men },
    { label: 'Ellas', value: dressCode?.women },
  ].filter((look): look is { label: string; value: string } => Boolean(look.value));

  return (
    <Cloth id="vestimenta" tone="var(--sky)">
      <SectionTitle
        vignette="hanger"
        eyebrow="Código de vestimenta"
        title={dressCode?.type ?? 'Hecho a tu medida'}
        description={dressCode?.description || 'Ponte eso que te queda como mandado a hacer y con lo que puedas bailar.'}
      />
      <Reveal className="mx-auto max-w-3xl">
        {looks.length > 0 && (
          <div className={cn('grid gap-5', looks.length > 1 && 'sm:grid-cols-2')}>
            {looks.map((look) => (
              <div key={look.label} className="hil-patch rounded-(--radius) bg-(--card) px-8 py-9 text-center">
                <p className={EYEBROW}>{look.label}</p>
                <p className={cn('mt-1 text-2xl leading-tight text-balance', TITLE)}>{look.value}</p>
              </div>
            ))}
          </div>
        )}
        {dressCode?.reservedColor && (
          <p role="note" className="mt-5 flex gap-3 rounded-(--radius) bg-(--butter) p-5 leading-relaxed">
            <TriangleAlert className="mt-1 size-4 shrink-0" aria-hidden="true" />
            <span>
              Un favor: el color{' '}
              {dressCode.reservedColor.hex && (
                <span className="mx-0.5 inline-block size-3.5 rounded-full border border-current/30 align-[-2px]" style={{ backgroundColor: dressCode.reservedColor.hex }} />
              )}{' '}
              <strong className="font-semibold">{dressCode.reservedColor.name}</strong> {dressCode.reservedColor.description}
            </span>
          </p>
        )}
        {swatches.length > 0 && (
          <div className="mt-14 text-center">
            <p className={cn('text-2xl', TITLE)}>Hilos que combinan con la fiesta</p>
            <ul className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-7">
              {swatches.map((swatch) => (
                <li key={`${swatch.hex}-${swatch.label}`} className="w-20">
                  <Spool color={swatch.hex} className="mx-auto h-24 w-auto transition-transform duration-300 hover:-rotate-6" />
                  <span className="mt-2 block text-sm leading-tight font-medium">{swatch.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Reveal>
    </Cloth>
  );
}

interface FooterProps {
  names: [string, string];
  dateLabel: string;
  closingMessage: string | null;
  tagline: string | null;
}

/** The thread ends tied in a bow over the names. */
export function Footer({ names, dateLabel, closingMessage, tagline }: FooterProps) {
  return (
    <footer className="relative bg-(--lilac) px-5 pt-20 pb-28 text-center">
      <div className="hil-pinked absolute inset-x-0 -top-[9px] rotate-180 text-(--lilac)" aria-hidden="true" />
      <Bow className="mx-auto w-[min(100%,380px)]" />
      <p className="mx-auto mt-8 max-w-lg text-lg leading-relaxed text-pretty sm:text-xl">
        {closingMessage || 'Gracias por ser parte de este tejido. Con gente como tú, no hay hilo que se rompa.'}
      </p>
      <p className="mx-auto mt-8 font-syne leading-[1] font-extrabold tracking-tight" style={{ fontSize: nameSize(names, { max: 80, width: 86, em: 0.98 }) }}>
        {names[0]} <span className="text-(--primary)">&amp;</span> {names[1]}
      </p>
      {dateLabel && <p className="mt-4 text-lg font-medium tabular-nums">{dateLabel}</p>}
      {tagline && <p className="mx-auto mt-3 max-w-sm text-pretty text-(--foreground-soft)">{tagline}</p>}
      <SiteCredit labelClassName="mt-14 text-sm text-(--foreground-soft)" linkClassName="mx-auto mt-2 block w-fit" logoClassName="h-7" />
    </footer>
  );
}
