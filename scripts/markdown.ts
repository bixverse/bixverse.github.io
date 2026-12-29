/** Reads figures out of the markdown files that the benchmarks are copied from. */

/**
 * Returns the text under a heading.
 *
 * @param text - Markdown.
 * @param heading - The start of the heading line, hashes included.
 * @returns The text up to the next heading of the same level or above, or an
 *   empty string if the heading is missing.
 */
export function section(text: string, heading: string): string {
  const start = text.indexOf(`\n${heading}`);
  if (start < 0) return "";
  const body = text.slice(start + 1 + heading.length);
  const level = heading.split(" ", 1)[0]?.length ?? 1;
  const end = body.search(new RegExp(`\n#{1,${level}} `));
  return end < 0 ? body : body.slice(0, end);
}

/**
 * Returns the text from a marker onwards.
 *
 * @param text - Markdown.
 * @param marker - Text to start at.
 * @returns The rest of the text, or an empty string if the marker is missing.
 */
export function from(text: string, marker: string): string {
  const start = text.indexOf(marker);
  return start < 0 ? "" : text.slice(start);
}

/**
 * Collects the table rows of a text.
 *
 * @param text - Markdown, with one or more tables.
 * @returns The cells of every row, without bold and dagger marks.
 */
export function tableRows(text: string): string[][] {
  return text
    .split("\n")
    .filter((line) => line.startsWith("| "))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim().replace(/\*\*|†/g, "")),
    );
}

/**
 * Looks up a cell by row and column name.
 *
 * @param text - Markdown; the first row that holds the column name is the header.
 * @param row - First cell of the row.
 * @param column - Header of the column.
 * @returns The cell, or undefined if there is none.
 */
export function tableCell(
  text: string,
  row: string,
  column: string,
): string | undefined {
  const rows = tableRows(text);
  const index = rows.find((cells) => cells.includes(column))?.indexOf(column);
  if (index === undefined) return undefined;
  return rows.find((cells) => cells[0] === row)?.[index];
}

/**
 * Finds a table row by its leading cells.
 *
 * @param text - Markdown.
 * @param keys - What the first cells have to be.
 * @returns The first matching row, or an empty one.
 */
export function rowStartingWith(text: string, ...keys: string[]): string[] {
  const rows = tableRows(text);
  return rows.find((cells) => keys.every((key, i) => cells[i] === key)) ?? [];
}
