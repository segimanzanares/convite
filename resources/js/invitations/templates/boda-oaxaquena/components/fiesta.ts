/*
 * Shapes and colors shared by the illustrations and the sections of boda-oaxaquena (see OaxacaArt.tsx).
 */

/** The festive colors, in the order papel picado and swatches cycle through them. */
export const FIESTA = ['var(--rosa)', 'var(--marigold)', 'var(--turquesa)', 'var(--verde)', 'var(--morado)', 'var(--naranja)'];

/** A circle as a subpath, so it can be cut out of a shape with the evenodd rule. */
function hole(cx: number, cy: number, r: number): string {
  return `M${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
}

/** One flag of papel picado, 44 × 52 hanging from 0 0: a zigzag hem, a row of diamonds and a flower cut out. */
export const FLAG = [
  'M0 0 H 44 V 46 L 40 52 L 36 46 L 32 52 L 28 46 L 24 52 L 20 46 L 16 52 L 12 46 L 8 52 L 4 46 L 0 52 Z',
  ...[8, 15, 22, 29, 36].map((x) => `M${x} 5 l 2.4 3 l -2.4 3 l -2.4 -3 Z`),
  hole(22, 27, 3),
  hole(22, 19, 3.2),
  hole(22, 35, 3.2),
  hole(14, 27, 3.2),
  hole(30, 27, 3.2),
  hole(6, 40, 1.8),
  hole(38, 40, 1.8),
  hole(6, 16, 1.8),
  hole(38, 16, 1.8),
].join(' ');
