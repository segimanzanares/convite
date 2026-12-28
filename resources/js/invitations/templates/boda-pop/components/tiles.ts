export type FigureName = 'flower' | 'quarters' | 'eye' | 'heart' | 'union' | 'checker' | 'burst' | 'disco' | 'glass' | 'arches' | 'smile';

export interface TileSpec {
  figure: FigureName;
  background: string;
  a: string;
  b: string;
}

const P = 'var(--primary)';
const O = 'var(--orange)';
const Y = 'var(--yellow)';
const L = 'var(--lime)';
const V = 'var(--violet)';
const W = 'white';

/** The order in which the walls lay their tiles: no two neighbours share figure nor background. */
const TILES: TileSpec[] = [
  { figure: 'flower', background: O, a: Y, b: P },
  { figure: 'eye', background: V, a: L, b: V },
  { figure: 'quarters', background: Y, a: P, b: O },
  { figure: 'heart', background: W, a: P, b: P },
  { figure: 'checker', background: L, a: V, b: V },
  { figure: 'union', background: W, a: O, b: P },
  { figure: 'burst', background: V, a: Y, b: O },
  { figure: 'glass', background: L, a: V, b: O },
  { figure: 'smile', background: O, a: Y, b: V },
  { figure: 'disco', background: Y, a: V, b: L },
  { figure: 'arches', background: Y, a: V, b: O },
  { figure: 'flower', background: L, a: P, b: Y },
  { figure: 'quarters', background: V, a: O, b: L },
  { figure: 'eye', background: O, a: P, b: V },
  { figure: 'heart', background: V, a: O, b: O },
];

/** The tile at a place of the walls' order, for the ones that go alone. */
export function tileAt(index: number): TileSpec {
  return TILES[index % TILES.length];
}
