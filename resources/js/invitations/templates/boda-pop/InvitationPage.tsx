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
import { Tile } from './components/PopArt';
import { tileAt } from './components/tiles';
import {
  CountdownSection,
  DressCodeSection,
  EYEBROW,
  FamilySection,
  Footer,
  GallerySection,
  ProgramSection,
  Ribbon,
  SectionTitle,
  StorySection,
  TITLE,
  VenuesSection,
} from './components/Sections';
import './theme.css';

const GIFT_COLORS = {
  bank: 'bg-(--orange) text-(--ink)',
  registry: 'bg-(--violet) text-white',
  envelope: 'bg-(--primary) text-(--primary-foreground)',
};

/**
 * A modern wedding in loud colors, set like a poster: a wall of dancing tiles opens it, the names stretch and squeeze
 * in a duet, and full-width bands of fuchsia, orange, yellow, lime and violet follow, with the photos cut out in
 * shapes, the program as a set list and the countdown over spinning flowers.
 */
export function InvitationPage({ invitation }: { invitation: WeddingContent }) {
  const musicPlayerRef = useRef<MusicPlayerHandle>(null);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const couple = toCouple(invitation);
  const coupleTitle = `${couple.names[0]} & ${couple.names[1]}`;
  const { eventDate } = eventDates(invitation);
  const calendar = { dateTime: couple.weddingDateTime, name: `Boda ${coupleTitle}`, fileName: 'boda.ics' };
  const hasDressCode = invitation.dressCode !== null || invitation.swatches.length > 0;
  const ribbonWords = ['¡Sí, acepto!', coupleTitle, formatDate(eventDate, "d 'de' MMMM"), 'A bailar'].filter(Boolean);

  useEffect(() => {
    document.title = `${coupleTitle} — ¡Nos casamos!`;
  }, [coupleTitle]);

  useAutoScroll({ active: autoScrollActive, speed: 70, startDelay: 2500 });

  return (
    <div className="theme-boda-pop min-h-screen overflow-x-clip">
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
      <Ribbon words={ribbonWords} className="bg-(--ink) text-(--lime)" />
      <StorySection message={invitation.message} families={couple.families} photoUrl={invitation.cover ?? invitation.gallery[0]?.src ?? null} />
      {invitation.parents.length > 0 && <FamilySection parents={invitation.parents} godparents={invitation.godparents} />}
      {invitation.venues.length > 0 && <VenuesSection venues={invitation.venues} />}
      {invitation.program.length > 0 && <ProgramSection items={invitation.program} />}
      {invitation.eventAt && <CountdownSection targetDateTime={invitation.eventAt} calendar={calendar} venues={invitation.venues} />}
      {invitation.gallery.length > 0 && <GallerySection images={invitation.gallery} />}
      {hasDressCode && <DressCodeSection dressCode={invitation.dressCode} swatches={invitation.swatches} />}
      {invitation.gifts.length > 0 && (
        <GiftsSection
          className="bg-(--lime) [&_.max-w-4xl]:max-w-none"
          gifts={invitation.gifts}
          titleClassName={TITLE}
          iconColors={GIFT_COLORS}
          heading={
            <SectionTitle
              eyebrow="Mesa de regalos"
              title="Regálanos tu mejor paso"
              description="Con verte en la pista nos damos por bien servidos. Si además quieres lucirte, aquí hay opciones."
            />
          }
        />
      )}

      <div id="rsvp" className="scroll-mt-4">
        <RsvpSection
          className="bg-(--primary)"
          whatsappNumber={couple.rsvpWhatsappNumber}
          deadlineLabel={couple.rsvpDeadlineLabel}
          calendar={calendar}
          venues={invitation.venues}
          titleClassName={TITLE}
          eyebrowClassName={EYEBROW}
          doneArt={<Tile spec={tileAt(8)} className="mx-auto size-32 rounded-full" />}
          emojis={{ yes: '🪩', no: '💔' }}
          doneMessages={{ yes: '¡Nos vemos en la pista!', no: 'Vas a hacer falta; bailaremos una por ti.' }}
        />
      </div>

      <UiWishesSection
        titleClassName={TITLE}
        header={<SectionTitle eyebrow="Libro de buenos deseos" title="Grítalo por escrito" description="Un consejo, una anécdota, una porra: todo lo que nos escribas aquí se queda con nosotros." />}
      />

      <Footer names={couple.names} dateLabel={couple.footerDateLabel} closingMessage={invitation.closingMessage} tagline={invitation.tagline} />
    </div>
  );
}

export default InvitationPage;
