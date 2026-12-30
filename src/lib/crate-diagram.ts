/** Works out the lines of the crate diagram from its layout. */

import type { Crate } from "../data/crates.ts";

/** A line across the gap between two rows, as columns from the left. */
export interface Wire {
  fromColumn: number;
  toColumn: number;
}

/** Marks a cell that only carries a line through its row. */
export const WIRE_CELL = "|";

/**
 * Routes every dependency from a crate down to the crate it builds on.
 *
 * A dependency more than one row down runs straight through wire cells and
 * crosses to its column in the last gap.
 *
 * @param rows - Crate names by row and column, as in `crateRows`.
 * @param crates - The crates by name.
 * @returns The wires in each gap, one list per pair of neighbouring rows.
 * @throws If a crate has no place, or a cell on the way is not a wire cell.
 */
export function routeWires(
  rows: readonly (readonly string[])[],
  crates: Readonly<Record<string, Crate>>,
): Wire[][] {
  const gaps: Wire[][] = rows.slice(1).map(() => []);
  for (const [row, names] of rows.entries()) {
    for (const [column, name] of names.entries()) {
      for (const dependency of crates[name]?.buildsOn ?? []) {
        const target = locateCrate(rows, dependency);
        for (let between = row + 1; between < target.row; between++) {
          if (rows[between]?.[column] !== WIRE_CELL) {
            throw new Error(`No wire for ${name} to ${dependency}`);
          }
          gaps[between - 1]?.push({ fromColumn: column, toColumn: column });
        }
        gaps[target.row - 1]?.push({
          fromColumn: column,
          toColumn: target.column,
        });
      }
    }
  }
  return gaps;
}

/**
 * Finds a crate's cell.
 *
 * @param rows - Crate names by row and column.
 * @param name - The crate.
 * @returns Its position.
 * @throws If it has none.
 */
function locateCrate(
  rows: readonly (readonly string[])[],
  name: string,
): { row: number; column: number } {
  for (const [row, names] of rows.entries()) {
    const column = names.indexOf(name);
    if (column >= 0) return { row, column };
  }
  throw new Error(`Crate not placed: ${name}`);
}
