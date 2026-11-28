import { useEffect, useRef, useState } from 'react';
import { GiftsSection } from '../../components/gender-reveal/DetailSections';
import { RsvpSection } from '../../components/gender-reveal/RsvpSection';
import { MusicPlayer, type MusicPlayerHandle } from '../../components/music/MusicPlayer';
import { UiWishesSection } from '../../components/wishes/UiWishesSection';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import { eventDates, formatDate, toCouple } from '../../lib/eventContent';
import type { WeddingContent } from '../../types/invitation';
import { Wreath } from './components/BotanicaArt';
import { Hero } from './components/Hero';
import { IntroScreen } from './components/IntroScreen';
import {
  CountdownSection,
  DressCodeSection,
  EYEBROW,
  FamilySection,
  Footer,
  GallerySection,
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
  envelope: 'bg-(--muted) text-(--primary)',
};

/**
 * A botanical wedding built on shadcn/ui's tokens, in sage, cream and terracotta: a wreath grows around the couple's
 * initials to open it, eucalyptus branches draw themselves and sway around an arched photo while leaves drift down,
 * the program hangs from a vine, a sprout grows out of its pot by the countdown and the photos sit in arched windows.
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
    document.title = `${coupleTitle} — Nuestra boda`;
  }, [coupleTitle]);

  useAutoScroll({ active: autoScrollActive, speed: 70 });

  return (
    <div className="theme-boda-botanica min-h-screen">
      <IntroScreen
        names={couple.names}
        dateLabel={formatDate(eventDate, "d 'de' MMMM 'de' yyyy")}
        onOpen={() => musicPlayerRef.current?.play()}
        onOpened={() => setAutoScrollActive(true)}
      />
      <MusicPlayer ref={musicPlayerRef} src={couple.musicFile} position="bottom-right" />

      <Hero
        names={couple.names}
        photoUrl={invitation.cover ?? invitation.gallery[0]?.src ?? null}
        dayLabel={formatDate(eventDate, "EEEE d 'de' MMMM 'de' yyyy")}
        timeLabel={formatDate(eventDate, "HH:mm 'hrs'")}
        place={invitation.venues[0]?.addressLines.at(-1)}
      />
      <StorySection message={invitation.message} families={couple.families} />
      {invitation.parents.length > 0 && <FamilySection parents={invitation.parents} godparents={invitation.godparents} />}
      {invitation.venues.length > 0 && <VenuesSection venues={invitation.venues} />}
      {invitation.program.length > 0 && <ProgramSection items={invitation.program} />}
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
              description="Si además quieres ayudarnos a sembrar nuestro nuevo hogar, aquí tienes algunas opciones."
            />
          }
        />
      )}

      <div id="rsvp" className="scroll-mt-4">
        <RsvpSection
          className="bot-paper bg-(--muted)"
          whatsappNumber={couple.rsvpWhatsappNumber}
          deadlineLabel={couple.rsvpDeadlineLabel}
          calendar={calendar}
          venues={invitation.venues}
          titleClassName={TITLE}
          eyebrowClassName={EYEBROW}
          doneArt={<Wreath className="size-40" />}
          emojis={{ yes: '🌿', no: '💌' }}
          doneMessages={{ yes: '¡Nos vemos entre flores!', no: 'Te vamos a extrañar; brindaremos por ti.' }}
        />
      </div>

      <UiWishesSection titleClassName={TITLE} eyebrowClassName={`mx-auto w-fit ${EYEBROW}`} />

      <Footer names={couple.names} dateLabel={couple.footerDateLabel} closingMessage={invitation.closingMessage} tagline={invitation.tagline} />
    </div>
  );
}

export default InvitationPage;
