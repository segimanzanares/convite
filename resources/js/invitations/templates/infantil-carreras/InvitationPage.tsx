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
import { initials, toCelebrant, yearsLabel } from '../../lib/eventContent';
import type { BirthdayContent } from '../../types/invitation';
import { ConesDivider, FinishDivider, FlagsDivider, TrafficLightDivider } from './components/RaceDividers';
import { RaceHero } from './components/RaceHero';
import './theme.css';

/** Stars and sparks drifting down the first screen, in place of the floral templates' petals. */
const SPARKS = ['★', '✦', '•', '★'];

/**
 * A kids' birthday at the racetrack, on the classic templates' shared sections: racing red, sunny yellow and asphalt
 * on cream, a race car carrying the age as its number, checkered flags, a traffic light, cones and tires, a finish
 * line, and leaning Racing Sans One titles.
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
    <div className="theme-infantil-carreras bg-(--card) text-(--foreground)">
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
      <FloatingPetals symbols={SPARKS} />
      <RaceHero celebrant={celebrant} photoUrl={invitation.cover} play={envelopeOpen} />
      <InvitationMessage
        eyebrow="Bandera verde"
        title="¡Arrancan los motores!"
        message={
          invitation.message ||
          `${firstName} cumple ${years} y lo vamos a celebrar a toda velocidad. Prepárate para una tarde de carreras, juegos y mucha diversión: no te quedes en los pits y ven a festejar con nosotros.`
        }
        signature={celebrant.hosts}
      />
      {invitation.parents && (
        <FamilySection
          eyebrow="El equipo de pits"
          title="Los jefes de equipo"
          intro={`Los papás de ${firstName} afinaron cada detalle de esta carrera para cruzar la meta contigo.`}
          parents={[invitation.parents]}
          ornament={<FlagsDivider className="mb-6" />}
        />
      )}
      <FullDivider text={`¡${years} a todo motor!`} />
      {invitation.venues.length > 0 && (
        <VenuesSection
          venues={invitation.venues}
          eyebrow="La pista"
          title="¿Dónde es la carrera?"
          intro="Enciende el GPS y acelera hasta la meta; toca el mapa para ver cómo llegar."
        />
      )}
      {invitation.program.length > 0 && <TrafficLightDivider className="pt-14" />}
      {invitation.program.length > 0 && (
        <ProgramTimeline
          items={invitation.program}
          eyebrow="Vuelta a vuelta"
          title="El circuito de la fiesta"
          intro="Arrancones, juegos, pastel y premiación: así será la carrera."
        />
      )}
      {invitation.eventAt && (
        <Countdown targetDateTime={invitation.eventAt} eyebrow="Cuenta regresiva" title="¡Para la bandera verde!" headingTone="dark" />
      )}
      {invitation.gallery.length > 0 && <FlagsDivider className="pt-16" />}
      {invitation.gallery.length > 0 && (
        <StoryGallery
          images={invitation.gallery}
          eyebrow="Sus mejores vueltas"
          title="Fotos de podio"
          intro={`Así ha acelerado ${firstName} desde su primera vuelta.`}
        />
      )}
      {invitation.gifts.length > 0 && <ConesDivider className="pt-16" />}
      {invitation.gifts.length > 0 && (
        <GiftsSection
          gifts={invitation.gifts}
          eyebrow="Regalos"
          title="Una parada en los pits"
          intro={[`Tu compañía es el mejor trofeo para ${firstName}.`, 'Si quieres traerle algo, aquí van algunas ideas:']}
        />
      )}
      <FinishDivider className="pt-12 pb-10" />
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
        tagline={invitation.tagline || `${years} a toda velocidad · ¡Gracias por venir!`}
      />
    </div>
  );
}

export default InvitationPage;
