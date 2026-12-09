import type { InvitationKind } from './invitation';

/** A question of the client's brief (see app/Services/InvitationBriefService.php). */
export type BriefField =
    | 'contact_name'
    | 'contact_phone'
    | 'names'
    | 'celebrant'
    | 'age'
    | 'event_date'
    | 'event_time'
    | 'due_label'
    | 'baby_name'
    | 'parents'
    | 'godparents'
    | 'grandparents'
    | 'hosts'
    | 'venues'
    | 'program'
    | 'dress_code'
    | 'gifts'
    | 'story'
    | 'message'
    | 'music'
    | 'rsvp_whatsapp'
    | 'photos'
    | 'notes';

export interface BriefPhoto {
    path: string;
    url: string;
}

/** What the client sent; every answer is optional but their name and the names of the event. */
export type BriefAnswers = Partial<Record<Exclude<BriefField, 'names' | 'photos' | 'age'>, string>> & {
    names?: string[];
    age?: number | string;
    photos?: BriefPhoto[];
};

/** The public form's props. */
export interface BriefForm {
    title: string;
    kind: InvitationKind;
    fields: BriefField[];
    answers: BriefAnswers;
    submitted_at: string | null;
    store_url: string;
    photo_url: string;
    max_photos: number;
}

/** The panel's props: the link to send the client and what they sent (null until they do). */
export interface BriefPanel {
    url: string | null;
    fields: BriefField[];
    answers: BriefAnswers | null;
    submitted_at: string | null;
}
