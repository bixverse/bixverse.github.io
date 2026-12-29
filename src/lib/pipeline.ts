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
 * @param source - The script. Anything above the first title is dropped.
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

/**
 * Checks that two scripts have the same steps, so that the page can show them
 * under one heading.
 *
 * @param first - Steps of one script.
 * @param second - Steps of the other.
 * @throws If a title differs or a step is missing.
 */
export function requireSameSteps(
  first: readonly PipelineStep[],
  second: readonly PipelineStep[],
): void {
  const titles = first.map((step) => step.title).join(", ");
  const otherTitles = second.map((step) => step.title).join(", ");
  if (titles !== otherTitles) {
    throw new Error(`Steps differ: "${titles}" and "${otherTitles}"`);
  }
}
