import { useEffect, useRef, useState } from 'react';
import { Envelope } from '../../components/envelope/Envelope';
import { FloatingPetals } from '../../components/hero/FloatingPetals';
import { InvitationMessage } from '../../components/message/InvitationMessage';
import { FamilySection } from '../../components/family/FamilySection';
import { FullDivider } from '../../components/divider/FullDivider';
import { ProgramTimeline } from '../../components/program/ProgramTimeline';
import { Countdown } from '../../components/countdown/Countdown';
import { StoryGallery } from '../../components/gallery/StoryGallery';
import { GiftsSection } from '../../components/gifts/GiftsSection';
import { VenuesSection } from '../../components/venues/VenuesSection';
import { RsvpSection } from '../../components/rsvp/RsvpSection';
import { WishesSection } from '../../components/wishes/WishesSection';
import { Footer } from '../../components/footer/Footer';
import { MusicPlayer, type MusicPlayerHandle } from '../../components/music/MusicPlayer';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import { initials, toCelebrant } from '../../lib/eventContent';
import type { BirthdayContent } from '../../types/invitation';
import { BalloonsDivider, BowDivider, CupcakeDivider, GiftDivider } from './components/PartyDividers';
import { PolkaHero } from './components/PolkaHero';
import './theme.css';

/** Hearts and dots drifting down the first screen, in place of the floral templates' petals. */
const CONFETTI = ['♥', '●', '•', '♥'];

/** "1 año", "3 años". */
function yearsLabel(age: number): string {
  return age === 1 ? '1 año' : `${age} años`;
}

/**
 * A kids' birthday in polka dots and bows, on the classic templates' shared sections: cherry red with white dots, pink
 * and a warm black, a big bow over the photo, balloons, a cupcake and a gift, and chunky Titan One titles.
 */
export function InvitationPage({ invitation }: { invitation: BirthdayContent }) {
  const musicPlayerRef = useRef<MusicPlayerHandle>(null);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const celebrant = toCelebrant(invitation);
  const { firstName, age } = celebrant;
  const years = yearsLabel(age);

  useEffect(() => {
    document.title = `${celebrant.name} — ${years}`;
  }, [celebrant.name, years]);

  useAutoScroll({ active: autoScrollActive, speed: 60 });

  return (
    <div className="theme-infantil-lunares bg-(--card) text-(--foreground)">
      <Envelope
        monogram={initials(...celebrant.name.split(/\s+/).slice(0, 2))}
        title={`${firstName} · ${years}`}
        ariaName={celebrant.name}
        onOpen={() => {
          setEnvelopeOpen(true);
          musicPlayerRef.current?.play();
        }}
        onOpened={() => setAutoScrollActive(true)}
      />
      <MusicPlayer ref={musicPlayerRef} src={celebrant.musicFile} position="bottom-center" />
      <FloatingPetals symbols={CONFETTI} />
      <PolkaHero celebrant={celebrant} photoUrl={invitation.cover} play={envelopeOpen} />
      <InvitationMessage
        eyebrow="Una invitación muy especial"
        title="¡Moños, lunares y diversión!"
        message={
          invitation.message ||
          `${firstName} cumple ${years} y lo vamos a celebrar con una fiesta llena de lunares, moños y risas. Ponte tu moño más bonito (o tu corbatín más elegante) y ven a jugar, bailar y comer pastel con nosotros.`
        }
        signature={celebrant.hosts}
      />
      {invitation.parents && (
        <FamilySection
          eyebrow="Con todo su cariño"
          title="Los anfitriones de la fiesta"
          intro={`Los papás de ${firstName} prepararon cada moño y cada globo con mucho amor para compartir este día contigo.`}
          parents={[invitation.parents]}
          ornament={<BowDivider className="mb-6" />}
        />
      )}
      <FullDivider text={`¡${years} de alegría!`} />
      {invitation.venues.length > 0 && (
        <VenuesSection
          venues={invitation.venues}
          eyebrow="El lugar de la fiesta"
          title="¿Dónde nos vemos?"
          intro="Sigue el camino de lunares hasta la fiesta; toca el mapa para ver cómo llegar."
        />
      )}
      {invitation.program.length > 0 && <BalloonsDivider className="pt-14" />}
      {invitation.program.length > 0 && (
        <ProgramTimeline
          items={invitation.program}
          eyebrow="Paso a pasito"
          title="¡Lo que nos espera!"
          intro="Juegos, baile, pastel y muchas sorpresas: así será la tarde."
        />
      )}
      {invitation.eventAt && (
        <Countdown targetDateTime={invitation.eventAt} eyebrow="Ya casi" title="¡Que empiece la fiesta!" headingTone="dark" />
      )}
      {invitation.gallery.length > 0 && <BowDivider className="pt-16" />}
      {invitation.gallery.length > 0 && (
        <StoryGallery
          images={invitation.gallery}
          eyebrow="Así ha crecido"
          title="Mis momentos favoritos"
          intro={`Cada cumpleaños, ${firstName} crece un poquito más… ¡y nos llena de alegría!`}
        />
      )}
      {invitation.gifts.length > 0 && <CupcakeDivider className="pt-16" />}
      {invitation.gifts.length > 0 && (
        <GiftsSection
          gifts={invitation.gifts}
          eyebrow="Regalos"
          title="Un detalle con moño"
          intro={[`Lo más bonito es que vengas a celebrar con ${firstName}.`, 'Si quieres sorprenderle con algo, aquí van algunas ideas:']}
        />
      )}
      <GiftDivider className="pt-10" />
      <RsvpSection
        whatsappNumber={celebrant.rsvpWhatsappNumber}
        deadlineLabel={celebrant.rsvpDeadlineLabel}
        calendar={{ dateTime: celebrant.eventDateTime, name: `Cumpleaños de ${firstName}`, fileName: 'cumpleanos.ics' }}
        venues={invitation.venues}
      />
      <WishesSection />
      <Footer
        title={celebrant.name}
        dateLabel={celebrant.footerDateLabel}
        tagline={invitation.tagline || `${years} de lunares y risas · ¡Gracias por venir!`}
      />
    </div>
  );
}

export default InvitationPage;
