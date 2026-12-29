/**
 * The inks of the crab's stage, and how a coloured frame splits into them.
 *
 * The page draws a frame as stacked <pre> elements, one per ink, so that CSS
 * can colour each of them by theme.
 */

/** Ink names in the order of their colour index; the CSS classes are "a-" plus the name. */
export const INKS = ["dim", "ink", "ember", "shade", "bed"] as const;

/** Colour index of each ink, by what it draws. */
export const Ink = {
  /** Dim rust: legs, shell spots, starfish, sand. */
  dim: 0,
  /** Rust orange: the crab itself. */
  body: 1,
  /** The eyes. */
  eyes: 2,
  /** The sunglasses worn on the light page. */
  glasses: 3,
  /** The sea bed behind the crab. */
  bed: 4,
} as const;

/** Colours for svg() and terminals; on the page the CSS decides. */
export const PALETTE = ["#8f2a14", "#ff7a45", "#ffe9d2", "#1c1210", "#57281c"];

/**
 * Splits one frame into a text per ink, each the size of the frame.
 *
 * @param text - Characters of the frame, rows separated by newlines.
 * @param colours - Colour index per cell, row-major and without the newlines.
 * @returns The texts in the order of `INKS`; they stack exactly.
 */
export function splitByInk(text: string, colours: ArrayLike<number>): string[] {
  const layers = INKS.map(() => "");
  let cell = 0;
  for (const character of text) {
    if (character === "\n") {
      for (const i of layers.keys()) layers[i] += "\n";
      continue;
    }
    // a themed palette lists the light page's colours and then the dark page's
    const ink = character === " " ? -1 : (colours[cell] ?? 0) % INKS.length;
    for (const i of layers.keys()) layers[i] += i === ink ? character : " ";
    cell += 1;
  }
  return layers;
}
