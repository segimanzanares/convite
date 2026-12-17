import { invitationSections } from '@/lib/invitation-sections';
import type { GettingStartedStep, Invitation } from '@/types';

/** The panel pages that have a help sheet. */
export type HelpTopic = 'guests' | 'rsvps' | 'seating' | 'gallery' | 'wishes';

type HelpTip = {
    title: string;
    text: string;
    /** Only shown when it holds for the invitation, e.g. its plan includes the feature it explains. */
    when?: (invitation: Invitation) => boolean;
};

type Help = {
    title: string;
    description: string;
    tips: HelpTip[];
};

const sections = (invitation: Invitation) => invitationSections(invitation);

/** What each page is for and how to use it, in the words of its buttons, for the "?" sheet. */
export const PAGE_HELP: Record<HelpTopic, Help> = {
    guests: {
        title: 'Cómo usar la lista de invitados',
        description:
            'Aquí registras a quién invitas y le envías a cada quien su enlace personal.',
        tips: [
            {
                title: 'Un invitado es una familia o grupo',
                text: 'En «Lugares» pones cuántas personas incluye su invitación. Tu plan cuenta invitaciones, no personas.',
            },
            {
                title: 'Agrega o importa tu lista',
                text: 'Usa «Agregar invitado» para uno por uno, o «Importar» para subir tu lista desde Excel o Google Sheets guardada como CSV. Antes de guardar verás cómo quedó cada renglón.',
            },
            {
                title: 'Envía su enlace personal',
                text: 'Cada invitado tiene su propio enlace. El botón de WhatsApp abre tu WhatsApp con el mensaje listo para enviarlo; también puedes enviarlo por correo. La lista marca cuándo se envió y cuándo lo abrieron.',
            },
            {
                title: 'Imprime los pases',
                text: 'Con «Pases» imprimes un pase por invitado con el código QR de su enlace.',
                when: (invitation) => Boolean(invitation.guest_passes_url),
            },
            {
                title: 'Las mesas se asignan en el croquis',
                text: 'La mesa de cada invitado se toma del croquis de mesas, en la sección «Mesas».',
                when: (invitation) => sections(invitation).seating,
            },
            {
                title: 'Registro de llegadas el día del evento',
                text: 'Crea el enlace de puerta y compártelo con quien recibirá a tus invitados: desde su celular escanea el QR de cada pase y registra cuántos llegaron. Si generas uno nuevo, el anterior deja de funcionar.',
                when: (invitation) =>
                    (invitation.features ?? []).includes('check_in'),
            },
        ],
    },
    rsvps: {
        title: 'Cómo seguir las confirmaciones',
        description:
            'Aquí ves quién va a asistir, quién no y quién aún no responde.',
        tips: [
            {
                title: 'Las respuestas llegan solas',
                text: 'Cuando alguien confirma desde la invitación, su respuesta aparece aquí al momento.',
            },
            {
                title: 'Recuérdale a quien falte',
                text: 'Filtra por «Pendientes» para ver quién no ha respondido y vuelve a enviarle su enlace desde la lista de invitados.',
                when: (invitation) => sections(invitation).guests,
            },
            {
                title: 'Si alguien se equivocó',
                text: 'Elimina su respuesta: vuelve a quedar pendiente y puede responder de nuevo.',
            },
            {
                title: 'Llévatelas a Excel',
                text: '«Exportar a Excel (CSV)» descarga todas las respuestas, con los lugares y la mesa de cada invitado.',
            },
            {
                title: 'Un resumen cada mañana',
                text: 'Te enviamos por correo las respuestas del día anterior. Puedes desactivarlo en tu perfil.',
            },
        ],
    },
    seating: {
        title: 'Cómo armar tu croquis de mesas',
        description:
            'Dibuja el salón, coloca las mesas y sienta a tus invitados. Los cambios se guardan solos.',
        tips: [
            {
                title: 'Primero el salón y las mesas',
                text: 'Ajusta las medidas del salón y agrega mesas desde la barra de formas. Arrástralas para acomodarlas; al seleccionar una cambias su forma, sus lugares y su nombre.',
            },
            {
                title: 'Sienta a tus invitados',
                text: 'Arrastra a cada invitado de la lista a una mesa. Una familia que no cabe completa en una mesa puede repartirse en varias.',
            },
            {
                title: 'O deja que se acomoden solos',
                text: '«Acomodar automáticamente» sienta a quienes aún no tienen mesa, juntando a los del mismo grupo. No toca la mesa de honor ni las mesas marcadas como reservadas.',
            },
            {
                title: 'Cuenta por respuestas o por invitación',
                text: '«Según respuestas» cuenta a los confirmados de quien ya respondió; «Según invitación», siempre los lugares de cada invitación.',
            },
            {
                title: 'Imprime para el día del evento',
                text: 'Imprime el croquis con la lista de cada mesa y el tablero «Encuentra tu mesa» para la entrada.',
            },
            {
                title: 'Tus invitados verán su mesa',
                text: 'Una semana antes del evento, cada invitado ve en su enlace la mesa que le tocó.',
            },
        ],
    },
    gallery: {
        title: 'Cómo funciona la galería en vivo',
        description:
            'Tus invitados comparten sus fotos durante el evento y las ves aparecer en un muro.',
        tips: [
            {
                title: 'Crea el código QR',
                text: 'Con «Crear código QR» generas el enlace de la galería. Descárgalo e imprímelo para las mesas, o proyéctalo.',
            },
            {
                title: 'Tus invitados suben sus fotos',
                text: 'Escanean el QR con su celular y suben sus fotos, sin instalar nada ni crear una cuenta.',
            },
            {
                title: 'Proyecta el muro',
                text: '«Abrir muro» muestra las fotos conforme llegan, en una pantalla o proyector del salón.',
            },
            {
                title: 'Decide qué se muestra',
                text: 'Si eliges revisarlas antes, las fotos nuevas esperan tu aprobación para salir en el muro. Puedes ocultar o eliminar cualquiera.',
            },
            {
                title: 'Descárgalas a tiempo',
                text: '«Descargar fotos (ZIP)» las baja todas. Se eliminan unas semanas después del evento, junto con los datos de los invitados.',
            },
        ],
    },
    wishes: {
        title: 'Cómo funciona el libro de buenos deseos',
        description:
            'Tus invitados te dejan mensajes desde la invitación y te los quedas de recuerdo.',
        tips: [
            {
                title: 'Actívalo en tu invitación',
                text: '«Mostrar el libro en la invitación» agrega la sección para dejarte un mensaje. Está apagado hasta que lo actives.',
            },
            {
                title: 'Tú decides quién los lee',
                text: 'Puedes mostrar los mensajes aprobados en la invitación, o guardarlos solo para ti.',
            },
            {
                title: 'Revísalos antes, si prefieres',
                text: 'Con la revisión activada, cada mensaje nuevo espera tu aprobación. Puedes ocultar o eliminar cualquiera.',
            },
            {
                title: 'Guárdalos de recuerdo',
                text: '«Descargar PDF» junta todos los mensajes. Se eliminan unas semanas después del evento, así que descárgalos a tiempo.',
            },
        ],
    },
};

/** The tips of a page that apply to the invitation; without one, those that do not depend on it. */
export function helpTips(topic: HelpTopic, invitation?: Invitation): HelpTip[] {
    return PAGE_HELP[topic].tips.filter((tip) =>
        tip.when ? (invitation ? tip.when(invitation) : false) : true,
    );
}

/** How the client's getting started checklist names and explains each step. */
export const STEP_COPY: Record<
    GettingStartedStep['step'],
    { title: string; text: string; action: string }
> = {
    guests: {
        title: 'Agrega a tus invitados',
        text: 'Cada invitado es una familia o grupo con su propio enlace. Agrégalos uno por uno o importa tu lista desde Excel.',
        action: 'Ir a invitados',
    },
    send: {
        title: 'Envía las invitaciones',
        text: 'Desde la lista, envía a cada quien su enlace por WhatsApp o por correo.',
        action: 'Enviar',
    },
    rsvps: {
        title: 'Da seguimiento a las confirmaciones',
        text: 'Revisa quién ya respondió y recuérdale a quien falte.',
        action: 'Ver confirmaciones',
    },
    seating: {
        title: 'Arma tu croquis y asigna mesas',
        text: 'Dibuja el salón, coloca las mesas y sienta a tus invitados. Conviene hacerlo cuando ya respondió la mayoría.',
        action: 'Ir al croquis',
    },
    wishes: {
        title: 'Activa el libro de buenos deseos',
        text: 'Para que tus invitados te dejen mensajes desde la invitación.',
        action: 'Ir al libro',
    },
    gallery: {
        title: 'Prepara la galería en vivo',
        text: 'Crea el código QR e imprímelo para las mesas: el día del evento tus invitados subirán ahí sus fotos.',
        action: 'Ir a la galería',
    },
    check_in: {
        title: 'Prepara el registro en la puerta',
        text: 'Crea el enlace de puerta en la lista de invitados y compártelo con quien recibirá a tus invitados el día del evento.',
        action: 'Ir a invitados',
    },
};
