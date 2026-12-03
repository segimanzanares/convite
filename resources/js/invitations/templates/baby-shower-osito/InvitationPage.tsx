import { useEffect, useRef, useState } from 'react';
import {
  DiapersSection,
  DressCodeSection,
  GallerySection,
  GiftsSection,
  HostsSection,
  ProgramSection,
  RsvpSection,
  VenuesSection,
} from '../../components/baby-shower/Sections';
import { MusicPlayer, type MusicPlayerHandle } from '../../components/music/MusicPlayer';
import { UiWishesSection } from '../../components/wishes/UiWishesSection';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import { formatDate, toParentsToBe } from '../../lib/eventContent';
import type { BabyShowerContent } from '../../types/invitation';
import { BearHug, DiaperStack } from './components/OsitoArt';
import { Hero } from './components/Hero';
import { IntroScreen } from './components/IntroScreen';
import { CountdownSection, EYEBROW, Footer, SectionTitle } from './components/Sections';
import './theme.css';

const TITLE = 'font-fuzzy-bubbles font-bold';

/**
 * A teddy-bear baby shower, built on shadcn/ui's tokens: the visitor wakes up a bear asleep in its cradle, the bear
 * waves from a hot-air balloon in the hero while clouds drift by, paw prints walk across the countdown, a stack of
 * diapers bounces over the diaper shower, the bear hugs a beating heart once the guest answers and falls asleep on a
 * cloud under the moon in the footer.
 */
export function InvitationPage({ invitation }: { invitation: BabyShowerContent }) {
  const musicPlayerRef = useRef<MusicPlayerHandle>(null);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const parents = toParentsToBe(invitation);
  const calendar = {
    dateTime: parents.eventDateTime,
    name: `Baby shower · ${parents.namesLabel}`,
    fileName: 'baby-shower.ics',
  };

  useEffect(() => {
    document.title = `${parents.namesLabel} — Baby shower`;
  }, [parents.namesLabel]);

  useAutoScroll({ active: autoScrollActive, speed: 70 });

  return (
    <div className="theme-baby-shower-osito min-h-screen font-mali">
      <IntroScreen
        names={parents.namesLabel}
        dateLabel={formatDate(parents.eventDate, "d 'de' MMMM")}
        onOpen={() => musicPlayerRef.current?.play()}
        onOpened={() => setAutoScrollActive(true)}
      />
      <MusicPlayer ref={musicPlayerRef} src={parents.musicFile} position="bottom-right" />

      <Hero
        names={parents.namesLabel}
        eventDate={parents.eventDate}
        venueName={invitation.venues[0]?.name}
        babyName={invitation.babyName}
        dueLabel={invitation.dueLabel}
        message={invitation.message}
      />

      {invitation.eventAt && <CountdownSection targetDateTime={invitation.eventAt} calendar={calendar} venues={invitation.venues} />}

      <div id="detalles" className="scroll-mt-4">
        {invitation.venues.length > 0 && (
          <VenuesSection
            venues={invitation.venues}
            titleClassName={TITLE}
            heading={<SectionTitle eyebrow="Te esperamos en" title="Aquí aterriza el globo" description="Toca «Cómo llegar» para abrir la ruta en tu teléfono." />}
          />
        )}
        {invitation.program.length > 0 && (
          <ProgramSection
            items={invitation.program}
            fallbackIcon="🧸"
            titleClassName={TITLE}
            className="bg-(--muted)"
            heading={<SectionTitle eyebrow="El itinerario" title="Así será el paseo" description="Juegos, antojitos y muchos abrazos para celebrar al bebé." />}
          />
        )}
      </div>
      {invitation.hosts.length > 0 && (
        <HostsSection
          groups={invitation.hosts}
          titleClassName={TITLE}
          heading={<SectionTitle eyebrow="Te invitan" title="Con un abrazo de oso" description="Quienes preparan con todo su cariño esta fiesta para el osito." />}
        />
      )}
      {invitation.diapers && (
        <DiapersSection
          diapers={invitation.diapers}
          titleClassName={TITLE}
          className="bg-(--muted)"
          heading={
            <SectionTitle
              art={<DiaperStack className="mx-auto mb-4 w-28" />}
              eyebrow="Para la pañalera"
              title="Lluvia de pañales"
              description="Los ositos crecen rapidísimo: cada paquete será de gran ayuda para los papás."
            />
          }
        />
      )}
      {invitation.gallery.length > 0 && (
        <GallerySection
          images={invitation.gallery}
          heading={<SectionTitle eyebrow="Nuestro álbum" title="Esperando a nuestro osito" description="Recuerdos de estos meses tan dulces." />}
        />
      )}
      {invitation.dressCode && (
        <DressCodeSection
          dressCode={invitation.dressCode}
          titleClassName={TITLE}
          className="bg-(--muted)"
          heading={<SectionTitle eyebrow="Qué ponerte" title="Código de vestimenta" />}
        />
      )}
      {invitation.gifts.length > 0 && (
        <GiftsSection
          gifts={invitation.gifts}
          titleClassName={TITLE}
          heading={
            <SectionTitle
              eyebrow="Para su llegada"
              title="Mesa de regalos"
              description="Tu cariño es lo más importante; si quieres consentir al osito, aquí hay algunas ideas."
            />
          }
        />
      )}

      <div id="confirmar" className="scroll-mt-4">
        <RsvpSection
          className="bg-(--muted)"
          whatsappNumber={parents.rsvpWhatsappNumber}
          deadlineLabel={parents.rsvpDeadlineLabel}
          calendar={calendar}
          venues={invitation.venues}
          titleClassName={TITLE}
          eyebrowClassName={EYEBROW}
          doneArt={<BearHug />}
          emojis={{ yes: '🧸', no: '💌' }}
        />
      </div>

      <UiWishesSection titleClassName={TITLE} eyebrowClassName={`mx-auto w-fit ${EYEBROW}`} />

      <Footer
        names={parents.namesLabel}
        dateLabel={parents.footerDateLabel}
        closingMessage={invitation.closingMessage || 'Gracias por acompañarnos en este viaje tan dulce. ¡Muy pronto el osito estará en casa y queremos que lo conozcas!'}
        tagline={invitation.tagline}
      />
    </div>
  );
}

export default InvitationPage;
