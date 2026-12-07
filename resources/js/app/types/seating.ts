/** What a piece of the seating chart is: a table, or a part of the venue without chairs. */
export type TableShape =
    | 'round'
    | 'square'
    | 'rectangular'
    | 'imperial'
    | 'u_shape'
    | 'dance_floor'
    | 'stage';

export type SeatingTableOptions = {
    /** Long tables: chairs on one side only, e.g. the couple's table. */
    one_sided?: boolean;
    /** Tables with chairs: the automatic arrangement leaves it alone, e.g. for the family of the couple. */
    reserved?: boolean;
    /** Horseshoe: chairs inside the U too. */
    inner_seats?: boolean;
    /** Dance floor and stage: their size, in centimetres. */
    width?: number;
    height?: number;
};

export type SeatingTable = {
    /** The table's id once saved, or a key the page made up for a new one ("new-3"). */
    key: string;
    label: string;
    shape: TableShape;
    capacity: number;
    /** Centre on the venue's plan, in centimetres from its top left corner. */
    x: number;
    y: number;
    rotation: number;
    options: SeatingTableOptions;
};

/** How many of a guest's seats sit at a table. */
export type SeatingAssignment = {
    guest_id: number;
    table_key: string;
    seats: number;
};

export type SeatingGuest = {
    id: number;
    name: string;
    seats: number;
    group: string | null;
    rsvp: { attending: boolean; seats_confirmed: number } | null;
};

/** The chairs each shape allows, as the server checks them. */
export type SeatingShapeLimits = {
    value: TableShape;
    has_seats: boolean;
    default: number;
    min: number;
    max: number;
};

export type SeatingRoom = { width: number; height: number };

/** The chart as SeatingService::chart sends it. */
export type SeatingChart = {
    /** Goes up with every saved change; a save based on an older one is turned down. */
    revision: number;
    room: SeatingRoom;
    tables: (Omit<SeatingTable, 'key' | 'options'> & {
        id: number;
        options: SeatingTableOptions;
    })[];
    assignments: { guest_id: number; table_id: number; seats: number }[];
    guests: SeatingGuest[];
    /** The groups of the event's kind, then the others its guests have. */
    groups: string[];
    shapes: SeatingShapeLimits[];
};
