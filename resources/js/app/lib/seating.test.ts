import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
    SeatingAssignment,
    SeatingGuest,
    SeatingTable,
    TableShape,
} from '../types/seating.ts';
import {
    autoArrange,
    groupColors,
    layoutFromChart,
    nextTableNumber,
    normalizeAssignments,
    occupancy,
    placement,
    tableGeometry,
    tableName,
    tablesName,
    UNGROUPED_COLOR,
} from './seating.ts';

// The seating chart's geometry and arrangement, run with `npm run test:js` (Node's own test runner, which reads the
// TypeScript as it is).

function table(key: string, attributes: Partial<SeatingTable> = {}): SeatingTable {
    return {
        key,
        label: key,
        shape: 'round',
        capacity: 10,
        x: 0,
        y: 0,
        rotation: 0,
        options: {},
        ...attributes,
    };
}

function guest(id: number, seats: number, attributes: Partial<SeatingGuest> = {}): SeatingGuest {
    return { id, name: `Invitado ${id}`, seats, group: null, rsvp: null, ...attributes };
}

const seat = (guest_id: number, table_key: string, seats: number): SeatingAssignment => ({
    guest_id,
    table_key,
    seats,
});

/** Seats each guest has at each table, as "guest@table": seats, to compare arrangements whatever their order. */
function seatsByGuest(assignments: SeatingAssignment[]): Record<string, number> {
    return Object.fromEntries(
        assignments.map((assignment) => [`${assignment.guest_id}@${assignment.table_key}`, assignment.seats]),
    );
}

describe('tableGeometry', () => {
    it('puts one chair per seat around a round table, at the same distance from its centre', () => {
        const { seats, body } = tableGeometry(table('1', { capacity: 10 }));
        const distances = seats.map((chair) => Math.round(Math.hypot(chair.x, chair.y)));

        assert.equal(seats.length, 10);
        assert.equal(new Set(distances).size, 1);
        assert.equal(body.kind, 'circle');
        assert.ok(body.kind === 'circle' && body.r < distances[0]);
    });

    it('gives every shape with chairs as many chairs as its capacity', () => {
        const shapes: [TableShape, number][] = [
            ['round', 12],
            ['square', 10],
            ['rectangular', 30],
            ['imperial', 70],
            ['u_shape', 50],
        ];

        for (const [shape, capacity] of shapes) {
            assert.equal(tableGeometry(table('t', { shape, capacity })).seats.length, capacity, shape);
        }
    });

    it('seats a head table on one side only, facing the room', () => {
        const { seats } = tableGeometry(table('Novios', { shape: 'rectangular', capacity: 8, options: { one_sided: true } }));

        assert.equal(seats.length, 8);
        assert.ok(seats.every((chair) => chair.y < 0 && chair.angle === -90));
    });

    it('leaves the inside of a horseshoe empty when asked to', () => {
        const inside = tableGeometry(table('U', { shape: 'u_shape', capacity: 20 }));
        const outside = tableGeometry(table('U', { shape: 'u_shape', capacity: 20, options: { inner_seats: false } }));

        assert.equal(inside.seats.length, 20);
        assert.equal(outside.seats.length, 20);
        // Without inner chairs the U grows to fit them all outside
        assert.ok(outside.extent.height > inside.extent.height);
    });

    it('draws the dance floor at its size, without chairs', () => {
        const { seats, extent } = tableGeometry(table('Pista', { shape: 'dance_floor', capacity: 0, options: { width: 600, height: 400 } }));

        assert.deepEqual(seats, []);
        assert.deepEqual(extent, { width: 300, height: 200 });
    });
});

describe('names', () => {
    it('names numbered tables "Mesa" and leaves the others as they are', () => {
        assert.equal(tableName('4'), 'Mesa 4');
        assert.equal(tableName('Novios'), 'Novios');
        assert.equal(tablesName(['4']), 'Mesa 4');
        assert.equal(tablesName(['4', '5']), 'Mesas 4 y 5');
        assert.equal(tablesName(['3', '4', '5']), 'Mesas 3, 4 y 5');
        assert.equal(tablesName(['Novios', '2']), 'Novios y Mesa 2');
        assert.equal(tablesName([]), '');
    });

    it('numbers a new table after the highest one', () => {
        assert.equal(nextTableNumber([]), '1');
        assert.equal(nextTableNumber([table('3'), table('Novios'), table('10')]), '11');
    });
});

describe('occupancy', () => {
    const guests = [
        guest(1, 4, { rsvp: { attending: true, seats_confirmed: 3 } }),
        guest(2, 2, { rsvp: { attending: false, seats_confirmed: 0 } }),
        guest(3, 5),
    ];
    const assignments = [seat(1, 'a', 4), seat(2, 'a', 2), seat(3, 'b', 2)];

    it('counts by the answers: what each guest confirmed, nothing of who will not come', () => {
        const counted = occupancy(assignments, guests, 'rsvp');

        assert.deepEqual(counted.effective, [3, 0, 2]);
        assert.deepEqual(counted.occupied, { a: 3, b: 2 });
        assert.deepEqual(counted.remaining, { 1: 0, 2: 0, 3: 3 });
    });

    it('counts by the invitations: every seat of each guest', () => {
        const counted = occupancy(assignments, guests, 'invited');

        assert.deepEqual(counted.effective, [4, 2, 2]);
        assert.deepEqual(counted.occupied, { a: 6, b: 2 });
        assert.deepEqual(counted.remaining, { 1: 0, 2: 0, 3: 3 });
    });

    it('never seats more of a guest than their invitation has', () => {
        assert.deepEqual(normalizeAssignments([seat(3, 'a', 4), seat(3, 'b', 4)], [guest(3, 5)]), [
            seat(3, 'a', 4),
            seat(3, 'b', 1),
        ]);
    });
});

describe('placement', () => {
    it('colours the chairs by group, fades who has not answered and lists each table\'s guests', () => {
        const colorOf = groupColors(['Familia de la novia']);
        const bride = guest(1, 2, { group: 'Familia de la novia', rsvp: { attending: true, seats_confirmed: 2 } });
        const friend = guest(2, 1);
        const declined = guest(3, 2, { rsvp: { attending: false, seats_confirmed: 0 } });
        const layout = {
            room: { width: 2400, height: 1600 },
            tables: [table('a')],
            assignments: [seat(1, 'a', 2), seat(2, 'a', 1), seat(3, 'a', 2), seat(2, 'gone', 1)],
        };

        const result = placement(layout, [bride, friend, declined], 'rsvp', colorOf);

        assert.deepEqual(result.owners.a, [
            { guestId: 1, color: colorOf('Familia de la novia'), faded: false },
            { guestId: 1, color: colorOf('Familia de la novia'), faded: false },
            { guestId: 2, color: UNGROUPED_COLOR, faded: true },
        ]);
        assert.deepEqual(result.seated.a.map(({ guest, seats }) => [guest.id, seats]), [[1, 2], [2, 1]]);
        assert.deepEqual(result.tablesOf, { 1: ['a'], 2: ['a'] });
    });

    it('keys the tables of a saved chart by their id', () => {
        const layout = layoutFromChart({
            revision: 3,
            room: { width: 2400, height: 1600 },
            tables: [{ id: 7, label: '1', shape: 'round', capacity: 10, x: 0, y: 0, rotation: 0, options: {} }],
            assignments: [{ guest_id: 1, table_id: 7, seats: 2 }],
            guests: [],
            groups: [],
            shapes: [],
        });

        assert.equal(layout.tables[0].key, '7');
        assert.deepEqual(layout.assignments, [seat(1, '7', 2)]);
    });
});

describe('groupColors', () => {
    it('keeps each group\'s colour by its place in the list, and grey without a group', () => {
        const colorOf = groupColors(['Familia de la novia', 'Familia del novio']);

        assert.notEqual(colorOf('Familia de la novia'), colorOf('Familia del novio'));
        assert.equal(colorOf(null), UNGROUPED_COLOR);
        assert.equal(colorOf('Otro'), UNGROUPED_COLOR);
    });
});

describe('autoArrange', () => {
    it('seats a guest with their group when the group\'s table has room', () => {
        const tables = [table('a'), table('b')];
        const guests = [guest(1, 4, { group: 'Novia' }), guest(2, 3, { group: 'Novia' }), guest(3, 6, { group: 'Novio' })];
        const result = autoArrange(tables, [seat(1, 'b', 4)], guests, 'invited');

        assert.equal(result.placed, 2);
        assert.equal(seatsByGuest(result.assignments)['2@b'], 3);
        assert.equal(seatsByGuest(result.assignments)['3@a'], 6);
    });

    it('fills the table that leaves the fewest seats free, keeping large tables for large families', () => {
        const tables = [table('large', { shape: 'rectangular', capacity: 20 }), table('small', { capacity: 4 })];
        const result = autoArrange(tables, [], [guest(1, 4)], 'invited');

        assert.deepEqual(result.assignments, [seat(1, 'small', 4)]);
    });

    it('leaves the head table and reserved tables alone', () => {
        const tables = [
            table('Novios', { shape: 'rectangular', capacity: 8, options: { one_sided: true } }),
            table('reserved', { options: { reserved: true } }),
            table('a', { capacity: 4 }),
        ];
        const result = autoArrange(tables, [], [guest(1, 4), guest(2, 2)], 'invited');

        assert.deepEqual(result.assignments, [seat(1, 'a', 4)]);
        assert.equal(result.placed, 1);
        assert.equal(result.skipped, 1);
    });

    it('ignores the groups when asked to, filling the tightest table', () => {
        const tables = [table('group', { capacity: 10 }), table('tight', { capacity: 3 })];
        const guests = [guest(1, 5, { group: 'Novia' }), guest(2, 3, { group: 'Novia' })];

        const together = autoArrange(tables, [seat(1, 'group', 5)], guests, 'invited');
        const apart = autoArrange(tables, [seat(1, 'group', 5)], guests, 'invited', { keepGroups: false, splitLarge: false });

        assert.equal(seatsByGuest(together.assignments)['2@group'], 3);
        assert.equal(seatsByGuest(apart.assignments)['2@tight'], 3);
    });

    it('splits a family that fits at no table whole only when asked to, and only if the room is enough', () => {
        const tables = [table('a', { capacity: 6 }), table('b', { capacity: 6 })];
        const large = guest(1, 9);

        assert.equal(autoArrange(tables, [], [large], 'invited').skipped, 1);

        const split = autoArrange(tables, [], [large], 'invited', { keepGroups: true, splitLarge: true });
        assert.equal(split.placed, 1);
        assert.deepEqual(Object.values(seatsByGuest(split.assignments)).sort(), [3, 6]);

        const tooLarge = autoArrange(tables, [], [guest(1, 13)], 'invited', { keepGroups: true, splitLarge: true });
        assert.deepEqual(tooLarge.assignments, []);
        assert.equal(tooLarge.skipped, 1);
    });

    it('counts by the answers: who will not come takes no seat', () => {
        const declined = guest(1, 4, { rsvp: { attending: false, seats_confirmed: 0 } });
        const confirmed = guest(2, 6, { rsvp: { attending: true, seats_confirmed: 2 } });
        const result = autoArrange([table('a', { capacity: 4 })], [], [declined, confirmed], 'rsvp');

        assert.deepEqual(result.assignments, [seat(2, 'a', 2)]);
    });
});
