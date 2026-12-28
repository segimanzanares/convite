import { useEffect, useRef, useState } from 'react';
import { GiftsSection } from '../../components/gender-reveal/DetailSections';
import { RsvpSection } from '../../components/gender-reveal/RsvpSection';
import { MusicPlayer, type MusicPlayerHandle } from '../../components/music/MusicPlayer';
import { UiWishesSection } from '../../components/wishes/UiWishesSection';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import { eventDates, formatDate, toCouple } from '../../lib/eventContent';
import type { WeddingContent } from '../../types/invitation';
import { Hero } from './components/Hero';
import { Bow, Seam } from './components/HiloArt';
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
  bank: 'bg-(--sky) text-(--foreground)',
  registry: 'bg-(--lilac) text-(--foreground)',
  envelope: 'bg-(--butter) text-(--foreground)',
};

/**
 * A modern wedding in light colors, sewn with one red thread over pastel cloths: two basted cloths open it, a needle
 * joins the couple's two buttons with a heart, each section's vignette is drawn by the thread, the program is a row of
 * buttons, the gallery a quilt, the palette a set of spools, and the thread ends in a bow.
 */
export function InvitationPage({ invitation }: { invitation: WeddingContent }) {
  const musicPlayerRef = useRef<MusicPlayerHandle>(null);
  const [isOpened, setIsOpened] = useState(false);
  const couple = toCouple(invitation);
  const coupleTitle = `${couple.names[0]} & ${couple.names[1]}`;
  const { eventDate } = eventDates(invitation);
  const calendar = { dateTime: couple.weddingDateTime, name: `Boda ${coupleTitle}`, fileName: 'boda.ics' };
  const hasDressCode = invitation.dressCode !== null || invitation.swatches.length > 0;

  useEffect(() => {
    document.title = `${coupleTitle} — Nos casamos`;
  }, [coupleTitle]);

  useAutoScroll({ active: isOpened, speed: 70, startDelay: 4500 });

  return (
    <div className="theme-boda-hilo min-h-screen overflow-x-clip">
      <IntroScreen
        names={couple.names}
        dateLabel={formatDate(eventDate, "d 'de' MMMM 'de' yyyy")}
        onOpen={() => musicPlayerRef.current?.play()}
        onOpened={() => setIsOpened(true)}
      />
      <MusicPlayer ref={musicPlayerRef} src={couple.musicFile} position="bottom-right" />

      <Hero
        // Mounted again once the intro has gone, so its thread is sewn in front of the visitor
        key={isOpened ? 'opened' : 'closed'}
        names={couple.names}
        dayLabel={formatDate(eventDate, "EEEE d 'de' MMMM 'de' yyyy")}
        timeLabel={formatDate(eventDate, "HH:mm 'hrs'")}
        place={invitation.venues[0]?.addressLines.at(-1)}
      />
      <StorySection message={invitation.message} families={couple.families} photoUrl={invitation.cover ?? invitation.gallery[0]?.src ?? null} />
      {invitation.parents.length > 0 && <FamilySection parents={invitation.parents} godparents={invitation.godparents} />}
      {invitation.venues.length > 0 && <VenuesSection venues={invitation.venues} />}
      {invitation.program.length > 0 && <ProgramSection items={invitation.program} />}
      {invitation.eventAt && <CountdownSection targetDateTime={invitation.eventAt} calendar={calendar} venues={invitation.venues} />}
      <Seam kind="zigzag" />
      {invitation.gallery.length > 0 && <GallerySection images={invitation.gallery} />}
      {hasDressCode && <DressCodeSection dressCode={invitation.dressCode} swatches={invitation.swatches} />}
      {invitation.gifts.length > 0 && (
        <GiftsSection
          gifts={invitation.gifts}
          titleClassName={TITLE}
          iconColors={GIFT_COLORS}
          heading={
            <SectionTitle
              vignette="gift"
              eyebrow="Mesa de regalos"
              title="Tu abrazo ya es regalo"
              description="Y si quieres sumar una puntada a nuestra nueva casa, aquí hay algunas ideas."
            />
          }
        />
      )}
      <Seam kind="waves" />

      <div id="rsvp" className="scroll-mt-4">
        <RsvpSection
          className="pt-8! sm:pt-10!"
          whatsappNumber={couple.rsvpWhatsappNumber}
          deadlineLabel={couple.rsvpDeadlineLabel}
          calendar={calendar}
          venues={invitation.venues}
          titleClassName={TITLE}
          eyebrowClassName={EYEBROW}
          doneArt={<Bow className="w-full" />}
          emojis={{ yes: '🧵', no: '💌' }}
          doneMessages={{ yes: '¡Ya eres parte del tejido!', no: 'Te vamos a extrañar, pero el hilo no se rompe por la distancia.' }}
        />
      </div>

      <UiWishesSection
        titleClassName={TITLE}
        header={<SectionTitle vignette="heart" eyebrow="Libro de buenos deseos" title="Déjanos una puntada" description="Escríbenos unas palabras. Las guardaremos cosidas a este día para siempre." />}
      />

      <Footer names={couple.names} dateLabel={couple.footerDateLabel} closingMessage={invitation.closingMessage} tagline={invitation.tagline} />
    </div>
  );
}

export default InvitationPage;
