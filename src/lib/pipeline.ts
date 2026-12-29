/** Cuts the pipeline script into the steps that its page shows. */

/** One step of the pipeline. */
export interface PipelineStep {
  title: string;
  code: string;
  /** What to change for other data; text in backticks is code. */
  note: string;
}

/**
 * Splits a script at its "# %% Title" lines.
 *
 * @param source - The Python script. Anything above the first title is dropped.
 * @param notes - Notes by step title.
 * @returns The steps in order.
 * @throws If a step has no note.
 */
export function parseSteps(
  source: string,
  notes: Readonly<Record<string, string>>,
): PipelineStep[] {
  const cells = source
    .trim()
    .split(/^# %% /m)
    .slice(1);
  return cells.map((cell) => {
    const lineEnd = cell.indexOf("\n");
    const title = cell.slice(0, lineEnd);
    const note = notes[title];
    if (!note) throw new Error(`No note for the step "${title}"`);
    return { title, code: cell.slice(lineEnd + 1).trim(), note };
  });
}
