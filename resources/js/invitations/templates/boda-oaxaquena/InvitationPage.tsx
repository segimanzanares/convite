import { useEffect, useRef, useState } from 'react';
import { GiftsSection } from '../../components/gender-reveal/DetailSections';
import { RsvpSection } from '../../components/gender-reveal/RsvpSection';
import { MusicPlayer, type MusicPlayerHandle } from '../../components/music/MusicPlayer';
import { UiWishesSection } from '../../components/wishes/UiWishesSection';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import { eventDates, formatDate, toCouple } from '../../lib/eventContent';
import type { WeddingContent } from '../../types/invitation';
import { Hero } from './components/Hero';
import { IntroScreen } from './components/IntroScreen';
import { Marmota } from './components/OaxacaArt';
import {
  CountdownSection,
  DressCodeSection,
  EYEBROW,
  FamilySection,
  Footer,
  GallerySection,
  MezcalSection,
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
 * An Oaxacan wedding built on shadcn/ui's tokens, in rosa mexicano, marigold and turquoise on amate cream: a round of
 * cohetes opens it, the hero is the calenda coming down a street of colored façades (the monos of the couple dancing
 * around a twirling marmota, chinas oaxaqueñas with their baskets of flowers), papel picado flutters over the
 * sections, the band's trumpet plays under the program, two copitas of mezcal clink by an agave, the countdown is a
 * night of fireworks and the footer, the calenda at night with its marmotas.
 */
export function InvitationPage({ invitation }: { invitation: WeddingContent }) {
  const musicPlayerRef = useRef<MusicPlayerHandle>(null);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const couple = toCouple(invitation);
  const coupleTitle = `${couple.names[0]} & ${couple.names[1]}`;
  const { eventDate } = eventDates(invitation);
  const calendar = { dateTime: couple.weddingDateTime, name: `Boda ${coupleTitle}`, fileName: 'boda.ics' };
  const hasDressCode = invitation.dressCode !== null || invitation.swatches.length > 0;

  useEffect(() => {
    document.title = `${coupleTitle} — Nos casamos en Oaxaca`;
  }, [coupleTitle]);

  useAutoScroll({ active: autoScrollActive, speed: 70 });

  return (
    <div className="theme-boda-oaxaquena min-h-screen">
      <IntroScreen
        names={couple.names}
        dateLabel={formatDate(eventDate, "d 'de' MMMM 'de' yyyy")}
        onOpen={() => musicPlayerRef.current?.play()}
        onOpened={() => setAutoScrollActive(true)}
      />
      <MusicPlayer ref={musicPlayerRef} src={couple.musicFile} position="bottom-right" />

      <Hero
        names={couple.names}
        dayLabel={formatDate(eventDate, "EEEE d 'de' MMMM 'de' yyyy")}
        timeLabel={formatDate(eventDate, "HH:mm 'hrs'")}
        place={invitation.venues[0]?.addressLines.at(-1)}
      />
      <StorySection message={invitation.message} families={couple.families} photoUrl={invitation.cover ?? invitation.gallery[0]?.src ?? null} />
      {invitation.parents.length > 0 && <FamilySection parents={invitation.parents} godparents={invitation.godparents} />}
      {invitation.venues.length > 0 && <VenuesSection venues={invitation.venues} />}
      {invitation.program.length > 0 && <ProgramSection items={invitation.program} />}
      <MezcalSection />
      {invitation.eventAt && <CountdownSection targetDateTime={invitation.eventAt} calendar={calendar} venues={invitation.venues} />}
      {invitation.gallery.length > 0 && <GallerySection images={invitation.gallery} />}
      {hasDressCode && <DressCodeSection dressCode={invitation.dressCode} swatches={invitation.swatches} />}
      {invitation.gifts.length > 0 && (
        <GiftsSection
          gifts={invitation.gifts}
          titleClassName={TITLE}
          iconColors={GIFT_COLORS}
          heading={
            <SectionTitle
              eyebrow="Mesa de regalos"
              title="Tu presencia es nuestro mejor regalo"
              description="Si además quieres consentirnos, aquí tienes algunas ideas para nuestra nueva vida juntos."
            />
          }
        />
      )}

      <div id="rsvp" className="scroll-mt-4">
        <RsvpSection
          className="bg-(--muted)"
          whatsappNumber={couple.rsvpWhatsappNumber}
          deadlineLabel={couple.rsvpDeadlineLabel}
          calendar={calendar}
          venues={invitation.venues}
          titleClassName={TITLE}
          eyebrowClassName={EYEBROW}
          doneArt={<Marmota className="mx-auto h-44 w-auto" />}
          emojis={{ yes: '🎉', no: '💌' }}
          doneMessages={{ yes: '¡Nos vemos en la calenda!', no: 'Te vamos a extrañar; levantaremos una copita de mezcal por ti.' }}
        />
      </div>

      <UiWishesSection titleClassName={TITLE} eyebrowClassName={`mx-auto w-fit ${EYEBROW}`} />

      <Footer names={couple.names} dateLabel={couple.footerDateLabel} closingMessage={invitation.closingMessage} tagline={invitation.tagline} />
    </div>
  );
}

export default InvitationPage;
