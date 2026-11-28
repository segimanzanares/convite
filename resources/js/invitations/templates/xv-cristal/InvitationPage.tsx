import { useEffect, useRef, useState } from 'react';
import { GiftsSection } from '../../components/gender-reveal/DetailSections';
import { RsvpSection } from '../../components/gender-reveal/RsvpSection';
import { MusicPlayer, type MusicPlayerHandle } from '../../components/music/MusicPlayer';
import { UiWishesSection } from '../../components/wishes/UiWishesSection';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import { eventDates, formatDate, initials, toCelebrant } from '../../lib/eventContent';
import type { XvContent } from '../../types/invitation';
import { Snowflake } from './components/CristalArt';
import { Hero } from './components/Hero';
import { IntroScreen } from './components/IntroScreen';
import {
  ClosingSection,
  CountdownSection,
  DressCodeSection,
  EYEBROW,
  Footer,
  GallerySection,
  HonorSection,
  ProgramSection,
  SectionTitle,
  StorySection,
  TITLE,
  VenuesSection,
} from './components/Sections';
import './theme.css';

const GIFT_COLORS = {
  bank: 'bg-(--secondary) text-(--secondary-foreground)',
  registry: 'bg-(--accent) text-(--accent-foreground)',
  envelope: 'bg-(--primary) text-(--primary-foreground)',
};

/**
 * A winter XV built on shadcn/ui's tokens in ice, steel blue and silver: the frost thaws from the middle to open
 * it, a crystal chandelier sways over the photo cut as a hexagon of ice while snow falls and sparkles glint, the
 * program is marked with snowflakes and the countdown glows in hexagons on a winter night.
 */
export function InvitationPage({ invitation }: { invitation: XvContent }) {
  const musicPlayerRef = useRef<MusicPlayerHandle>(null);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const celebrant = toCelebrant(invitation);
  const { eventDate } = eventDates(invitation);
  const monogram = invitation.monogram || initials(...celebrant.name.split(/\s+/).slice(0, 2));
  const calendar = { dateTime: celebrant.eventDateTime, name: `XV años de ${celebrant.name}`, fileName: 'xv-anos.ics' };

  useEffect(() => {
    document.title = `${celebrant.name} — Mis XV Años`;
  }, [celebrant.name]);

  useAutoScroll({ active: autoScrollActive, speed: 75 });

  return (
    <div className="theme-xv-cristal min-h-screen">
      <IntroScreen
        firstName={celebrant.firstName}
        dateLabel={formatDate(eventDate, "d 'de' MMMM 'de' yyyy")}
        onOpen={() => musicPlayerRef.current?.play()}
        onOpened={() => setAutoScrollActive(true)}
      />
      <MusicPlayer ref={musicPlayerRef} src={celebrant.musicFile} position="bottom-right" />

      <Hero
        name={celebrant.name}
        firstName={celebrant.firstName}
        monogram={monogram}
        photo={invitation.heroPhoto}
        dayLabel={formatDate(eventDate, "EEEE d 'de' MMMM 'de' yyyy")}
        timeLabel={formatDate(eventDate, "HH:mm 'hrs'")}
        venueName={invitation.venues.at(-1)?.name}
      />
      {invitation.story && <StorySection story={invitation.story} monogram={monogram} />}
      {invitation.parents && <HonorSection parents={invitation.parents} godparents={invitation.godparents} />}
      {invitation.venues.length > 0 && <VenuesSection venues={invitation.venues} />}
      {invitation.program.length > 0 && <ProgramSection items={invitation.program} />}
      {invitation.eventAt && <CountdownSection targetDateTime={invitation.eventAt} calendar={calendar} venues={invitation.venues} />}
      {invitation.gallery.length > 0 && <GallerySection images={invitation.gallery} />}
      {invitation.dressCode && <DressCodeSection dressCode={invitation.dressCode} />}
      {invitation.gifts.length > 0 && (
        <GiftsSection
          gifts={invitation.gifts}
          titleClassName={TITLE}
          iconColors={GIFT_COLORS}
          heading={
            <SectionTitle
              eyebrow="Mesa de regalos"
              title="Tu compañía es mi mejor regalo"
              description="Si además quieres consentirme, aquí tienes algunas ideas."
            />
          }
        />
      )}

      <div id="confirmar" className="scroll-mt-4">
        <RsvpSection
          className="cri-frost"
          whatsappNumber={celebrant.rsvpWhatsappNumber}
          deadlineLabel={celebrant.rsvpDeadlineLabel}
          calendar={calendar}
          venues={invitation.venues}
          titleClassName={TITLE}
          eyebrowClassName={EYEBROW}
          doneArt={<Snowflake className="w-full text-(--ice-deep)" />}
          emojis={{ yes: '❄️', no: '💌' }}
          doneMessages={{ yes: '¡Nos vemos en mis XV!', no: 'Te voy a extrañar; gracias por avisarme.' }}
        />
      </div>

      <UiWishesSection titleClassName={TITLE} eyebrowClassName={`mx-auto w-fit ${EYEBROW}`} />

      <ClosingSection
        message={invitation.closingMessage || 'Quince años brillan una sola vez, y quiero que brillen contigo. Gracias por acompañarme en esta noche tan especial.'}
        signature={celebrant.firstName}
      />
      <Footer name={celebrant.name} dateLabel={celebrant.footerDateLabel} tagline={invitation.tagline} />
    </div>
  );
}

export default InvitationPage;
