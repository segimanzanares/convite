import { useEffect, useRef, useState } from 'react';
import { VideoEnvelope } from '../../components/envelope/VideoEnvelope';
import { GiftsSection } from '../../components/gender-reveal/DetailSections';
import { RsvpSection } from '../../components/gender-reveal/RsvpSection';
import { MusicPlayer, type MusicPlayerHandle } from '../../components/music/MusicPlayer';
import { UiWishesSection } from '../../components/wishes/UiWishesSection';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import { eventDates, formatDate, initials, toCelebrant } from '../../lib/eventContent';
import type { XvContent } from '../../types/invitation';
import envelopeVideo from './assets/envelope.mp4';
import envelopePoster from './assets/envelope-poster.webp';
import { Hero } from './components/Hero';
import { Pearl } from './components/PerlaArt';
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
 * A XV in blush paper and pearls built on shadcn/ui's tokens: it opens with a video of a pink envelope closed by a
 * pearl, whose light fills the screen as it opens; the hero is a video frame of tulips and bows that paper butterflies
 * fly across, every title hangs a strand of pearls, the program is a string of pearls and an open shell's pearl
 * shimmers by the countdown.
 */
export function InvitationPage({ invitation }: { invitation: XvContent }) {
  const musicPlayerRef = useRef<MusicPlayerHandle>(null);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const celebrant = toCelebrant(invitation);
  const { eventDate } = eventDates(invitation);
  const monogram = invitation.monogram || initials(...celebrant.name.split(/\s+/).slice(0, 2));
  const calendar = { dateTime: celebrant.eventDateTime, name: `XV años de ${celebrant.name}`, fileName: 'xv-anos.ics' };

  useEffect(() => {
    document.title = `${celebrant.name} — Mis XV Años`;
  }, [celebrant.name]);

  useAutoScroll({ active: autoScrollActive, speed: 75 });

  return (
    <div className="theme-xv-perla min-h-screen">
      <VideoEnvelope
        src={envelopeVideo}
        poster={envelopePoster}
        ariaName={celebrant.name}
        onOpen={() => {
          musicPlayerRef.current?.play();
          setIsEnvelopeOpen(true);
        }}
        onOpened={() => setAutoScrollActive(true)}
      >
        <span className="text-[11px] font-semibold tracking-[0.4em] text-(--envelope-ink) uppercase">Mis XV años</span>
        <span className="mt-1 font-script text-[clamp(52px,15vw,76px)] leading-none text-(--primary-deep) drop-shadow-[0_1px_0_oklch(1_0_0/0.5)]">
          {celebrant.firstName}
        </span>
        {eventDate && <span className="mt-2 font-gilda text-base text-(--envelope-ink)">{formatDate(eventDate, "d 'de' MMMM 'de' yyyy")}</span>}
      </VideoEnvelope>
      <MusicPlayer ref={musicPlayerRef} src={celebrant.musicFile} position="bottom-right" />

      <Hero
        name={celebrant.name}
        firstName={celebrant.firstName}
        monogram={monogram}
        photo={invitation.heroPhoto}
        dayLabel={formatDate(eventDate, "EEEE d 'de' MMMM 'de' yyyy")}
        timeLabel={formatDate(eventDate, "HH:mm 'hrs'")}
        venueName={invitation.venues.at(-1)?.name}
        isPlaying={isEnvelopeOpen}
      />
      {invitation.story && <StorySection story={invitation.story} monogram={monogram} />}
      {invitation.parents && (
        <HonorSection parents={invitation.parents} godparents={invitation.godparents} godparentsLikeParents={invitation.godparentsLikeParents} />
      )}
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
          className="prl-blush"
          whatsappNumber={celebrant.rsvpWhatsappNumber}
          deadlineLabel={celebrant.rsvpDeadlineLabel}
          calendar={calendar}
          venues={invitation.venues}
          titleClassName={TITLE}
          eyebrowClassName={EYEBROW}
          doneArt={<Pearl className="mx-auto w-2/3" />}
          emojis={{ yes: '🦋', no: '💌' }}
          doneMessages={{ yes: '¡Nos vemos en mis XV!', no: 'Te voy a extrañar; gracias por avisarme.' }}
        />
      </div>

      <UiWishesSection titleClassName={TITLE} eyebrowClassName={`mx-auto w-fit ${EYEBROW}`} />

      <ClosingSection
        message={invitation.closingMessage || 'Quince años brillan una sola vez, y quiero vivirlos rodeada de las personas que más quiero. Gracias por estar.'}
        signature={celebrant.firstName}
      />
      <Footer name={celebrant.name} dateLabel={celebrant.footerDateLabel} tagline={invitation.tagline} />
    </div>
  );
}

export default InvitationPage;
