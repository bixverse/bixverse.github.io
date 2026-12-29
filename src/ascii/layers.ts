/* One frame of a coloured piece as four texts, one per ink, each the frame's own size so they stack exactly. */
export const INKS = ["dim", "ink", "ember", "shade", "bed"] as const;

export function layers(text: string, color: ArrayLike<number>): string[] {
  const out = INKS.map(() => "");
  for (let k = 0, i = 0; k < text.length; k++) {
    const ch = text[k];
    if (ch === "\n") {
      for (let l = 0; l < out.length; l++) out[l] += "\n";
      continue;
    }
    // a themed palette lists the light page's colours and then the dark page's
    const ink = ch === " " ? -1 : color[i] % INKS.length;
    for (let l = 0; l < out.length; l++) out[l] += l === ink ? ch : " ";
    i++;
  }
  return out;
}
