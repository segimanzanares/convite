import { http } from '@inertiajs/react';
import { shrinkPhoto, uploadErrorMessage } from '@/lib/live-gallery';
import type { BriefField, BriefPhoto, InvitationKind } from '@/types';

/** How a question of the client's brief reads: its label, a hint under it and an example inside the input. */
export type BriefCopy = {
    label: string;
    hint?: string;
    placeholder?: string;
    /** A long answer, typed in several lines. */
    multiline?: boolean;
};

/** The groups the form and the panel show the questions in; a group without questions is left out. */
export const BRIEF_GROUPS: { title: string; fields: BriefField[] }[] = [
    { title: 'Tus datos', fields: ['contact_name', 'contact_phone'] },
    {
        title: 'El evento',
        fields: ['names', 'celebrant', 'age', 'event_date', 'event_time', 'due_label', 'baby_name'],
    },
    { title: 'Familia', fields: ['parents', 'godparents', 'grandparents', 'hosts'] },
    { title: 'Detalles del evento', fields: ['venues', 'program', 'dress_code', 'gifts'] },
    { title: 'Textos y música', fields: ['story', 'message', 'music', 'rsvp_whatsapp'] },
    { title: 'Fotos', fields: ['photos'] },
    { title: 'Algo más', fields: ['notes'] },
];

const isCouple = (kind: InvitationKind) => kind === 'wedding';
const hasParentsToBe = (kind: InvitationKind) => kind === 'gender_reveal' || kind === 'baby_shower';

const celebrantLabels: Partial<Record<InvitationKind, string>> = {
    xv: 'Nombre de la quinceañera',
    birthday: 'Nombre de quien cumple años',
    baptism: 'Nombre de quien se bautiza',
};

const venuesExamples: Partial<Record<InvitationKind, string>> = {
    wedding:
        'Ceremonia religiosa: Parroquia de San Juan, Av. Juárez 123, Centro. 5:00 pm. https://maps.app.goo.gl/...\nRecepción: Jardín Las Flores, Carretera a Tlacolula km 5. 7:00 pm. https://maps.app.goo.gl/...',
    xv: 'Misa: Templo de Santo Domingo, Macedonio Alcalá s/n. 6:00 pm. https://maps.app.goo.gl/...\nRecepción: Salón Los Arcos, Calz. Madero 456. 8:00 pm. https://maps.app.goo.gl/...',
    baptism:
        'Bautizo: Parroquia de San Juan, Av. Juárez 123, Centro. 12:00 pm. https://maps.app.goo.gl/...\nComida: Casa de la familia, Calle Pino 45, Col. Reforma. 2:30 pm',
};

const godparentsExamples: Partial<Record<InvitationKind, string>> = {
    wedding:
        'Padrinos de velación: Ana Torres Ruiz, Luis Gómez Peña\nPadrinos de anillos: Rosa Méndez Díaz, Jorge Pérez Luna\nPadrinos de lazo: ...',
    xv: 'Padrinos de misa: Ana Torres Ruiz, Luis Gómez Peña\nPadrinos de anillo: Rosa Méndez Díaz\nPadrinos de última muñeca: ...',
    baptism: 'Padrinos de bautizo: Ana Torres Ruiz, Luis Gómez Peña',
};

/** The label, hint and example of a question, worded for the kind of event. */
export function briefCopy(field: BriefField, kind: InvitationKind, maxPhotos = 20): BriefCopy {
    switch (field) {
        case 'contact_name':
            return { label: 'Tu nombre', placeholder: 'Ej. Mariana López' };
        case 'contact_phone':
            return {
                label: 'Tu WhatsApp',
                hint: 'Por si necesitamos aclarar algo contigo.',
                placeholder: 'Ej. 951 123 4567',
            };
        case 'names':
            return hasParentsToBe(kind)
                ? {
                      label: 'Nombres de los futuros papás',
                      hint: 'Tal como quieren que aparezcan en la invitación. Si es solo uno, deja vacío el segundo.',
                  }
                : {
                      label: 'Nombres de los novios',
                      hint: 'Tal como quieren que aparezcan en la invitación; puede ser solo el nombre de pila.',
                  };
        case 'celebrant':
            return {
                label: celebrantLabels[kind] ?? 'Nombre',
                hint: 'Nombre completo y, si es distinto, cómo quieres que aparezca.',
                placeholder: 'Ej. Valentina Ruiz García, «Vale»',
            };
        case 'age':
            return { label: '¿Cuántos años cumple?', placeholder: 'Ej. 30' };
        case 'event_date':
            return { label: 'Fecha del evento' };
        case 'event_time':
            return { label: 'Hora', hint: 'La hora en que empieza el evento.' };
        case 'due_label':
            return { label: '¿Cuándo llega el bebé?', placeholder: 'Ej. Abril de 2027' };
        case 'baby_name':
            return kind === 'gender_reveal'
                ? {
                      label: 'Nombres que eligieron',
                      hint: 'Si ya los tienen, el nombre si es niña y el nombre si es niño.',
                      placeholder: 'Si es niña: Sofía · Si es niño: Mateo',
                  }
                : {
                      label: 'Nombre del bebé',
                      hint: 'Si ya lo eligieron.',
                      placeholder: 'Ej. Emiliano',
                  };
        case 'parents':
            return isCouple(kind)
                ? {
                      label: 'Papás',
                      hint: 'Los nombres completos de los padres de la novia y de los padres del novio. Si alguno ya falleció y quieren mencionarlo, indícalo.',
                      placeholder:
                          'Padres de la novia: María Hernández López y José Ramírez Soto\nPadres del novio: Laura Díaz Ruiz y Carlos Méndez Gil',
                      multiline: true,
                  }
                : {
                      label: 'Papás',
                      hint: 'Los nombres completos de los papás.',
                      placeholder: 'María Hernández López y José Ramírez Soto',
                      multiline: true,
                  };
        case 'godparents':
            return {
                label: 'Padrinos',
                hint: 'Indica el tipo de apadrinamiento y los nombres completos de los padrinos, un tipo por renglón.',
                placeholder: godparentsExamples[kind],
                multiline: true,
            };
        case 'grandparents':
            return {
                label: 'Abuelos',
                hint: 'Los nombres de los abuelos que quieran mencionar.',
                placeholder: 'Abuelos maternos: Carmen Ruiz y Pedro López\nAbuelos paternos: Elena Díaz y Juan Méndez',
                multiline: true,
            };
        case 'hosts':
            return {
                label: '¿Quién organiza?',
                hint: 'Quién invita al baby shower.',
                placeholder: 'Con cariño, las tías: Rosa Méndez y Carmen Díaz',
                multiline: true,
            };
        case 'venues':
            return {
                label: 'Lugares',
                hint: 'Para cada lugar: qué se hace ahí, el nombre, la dirección y la hora. Si tienes el enlace de Google Maps, pégalo también.',
                placeholder:
                    venuesExamples[kind] ??
                    'Fiesta: Salón Los Arcos, Calz. Madero 456, Centro. 5:00 pm. https://maps.app.goo.gl/...',
                multiline: true,
            };
        case 'program':
            return {
                label: 'Itinerario',
                hint: 'Los momentos del evento con su hora, uno por renglón.',
                placeholder: isCouple(kind)
                    ? '5:00 pm Ceremonia\n7:00 pm Recepción\n8:30 pm Cena\n9:30 pm Primer baile'
                    : '5:00 pm Recepción\n6:30 pm Comida\n8:00 pm Pastel',
                multiline: true,
            };
        case 'dress_code':
            return {
                label: 'Código de vestimenta',
                hint: 'Formal, de etiqueta, casual... y si hay colores que los invitados deban usar o evitar.',
                placeholder: isCouple(kind) ? 'Formal. El blanco está reservado para la novia.' : 'Casual, en tonos pastel.',
                multiline: true,
            };
        case 'gifts':
            return {
                label: 'Regalos',
                hint: 'Mesa de regalos (tienda y número de evento), datos para transferencia o si prefieren lluvia de sobres.',
                placeholder: 'Mesa de regalos Liverpool: 51234567\nTransferencia: BBVA, CLABE 0121 8000 1234 5678 90, a nombre de Mariana López',
                multiline: true,
            };
        case 'story':
            return {
                label: 'Unas palabras para tus invitados',
                hint: 'Un texto breve: tu historia, un agradecimiento o lo que quieras contar. Lo adaptamos al diseño.',
                multiline: true,
            };
        case 'message':
            return {
                label: 'Frase o mensaje',
                hint: 'Una frase, cita o versículo para la invitación. Si no tienes, nosotros proponemos una.',
                multiline: true,
            };
        case 'music':
            return {
                label: 'Canción',
                hint: 'El nombre y el artista, o un enlace de YouTube o Spotify.',
                placeholder: 'Ej. Perfect — Ed Sheeran',
            };
        case 'rsvp_whatsapp':
            return {
                label: 'WhatsApp para confirmar asistencia',
                hint: 'El número al que los invitados confirmarán.',
                placeholder: 'Ej. 951 123 4567',
            };
        case 'photos':
            return {
                label: 'Fotos',
                hint: `Las fotos que quieres en la invitación, hasta ${maxPhotos}. Elige las de mejor calidad.`,
            };
        case 'notes':
            return {
                label: '¿Algo más que debamos saber?',
                hint: 'Cualquier detalle o idea: si es solo para adultos, un hashtag, hospedaje, colores favoritos...',
                multiline: true,
            };
    }
}

/**
 * Scale a photo down in the browser and upload it to the brief, returning where it was stored. Rejects with a message
 * for the client.
 */
export async function uploadBriefPhoto(url: string, file: File): Promise<BriefPhoto> {
    const data = new FormData();
    data.append('photo', await shrinkPhoto(file));

    try {
        const response = await http.getClient().request({
            method: 'post',
            url,
            data,
            headers: { Accept: 'application/json' },
        });

        return JSON.parse(response.data) as BriefPhoto;
    } catch (error) {
        throw new Error(uploadErrorMessage(error), { cause: error });
    }
}
