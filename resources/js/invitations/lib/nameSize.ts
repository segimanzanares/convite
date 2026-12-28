/**
 * The font size of the couple's names set in a wide display font, so the longest word of either fits its line on any
 * screen: `width` is how much of the viewport the line may take (in vw) and `max` the largest size, in px. `em` is the
 * average width of the font's letters.
 */
export function nameSize(names: string[], { max, width, em = 0.72 }: { max: number; width: number; em?: number }): string {
  const longest = Math.max(4, ...names.flatMap((name) => name.split(/\s+/)).map((word) => word.length));

  return `min(${max}px, ${(width / (longest * em)).toFixed(2)}vw)`;
}
