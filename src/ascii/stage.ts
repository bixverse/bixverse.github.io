/**
 * Drawing shapes on a grid of characters.
 *
 * Every cell is sampled at four points, and takes the character that fills the
 * same quarters as the shape. Edges are smoother that way, and things can move
 * by less than a cell.
 *
 * Units: one unit is a cell's width. A cell is twice as tall as it is wide, so
 * a row is two units.
 */

/** Something to put characters on. */
export interface Stage {
  /**
   * Sets a cell.
   *
   * @param column - From 0 at the left.
   * @param row - From 0 at the top.
   * @param character - A single character; a space clears the cell.
   * @param ink - Colour index, see `Ink`.
   */
  set(column: number, row: number, character: string, ink?: number): void;
}

/** A line with round ends, as thick as its two radii. */
export type Capsule = readonly [
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  startRadius: number,
  endRadius: number,
];

/** Cells to look at when filling a shape, edges included. */
export interface CellBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Tells whether a point is inside a shape, in units from the stage's corner. */
export type ShapeTest = (x: number, y: number) => boolean;

/** Characters by covered quarters: 1 top left, 2 top right, 4 and 8 below. */
const QUARTERS = " '`\",[/P.\\]Y_bd#";

/**
 * Limits a value to a range.
 *
 * @param value - The value.
 * @param low - Lower end.
 * @param high - Upper end.
 * @returns The closest value in the range.
 */
export function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

/**
 * Tells whether a point is inside a capsule.
 *
 * @param x - The point, in the capsule's coordinates.
 * @param y - The point, in the capsule's coordinates.
 * @param capsule - The capsule.
 * @returns True if it is inside.
 */
export function isInCapsule(x: number, y: number, capsule: Capsule): boolean {
  // read by index: destructuring an array goes through its iterator, which is
  // slow in a function that runs for every quarter of every cell
  const startX = capsule[0];
  const startY = capsule[1];
  const endX = capsule[2];
  const endY = capsule[3];
  const startRadius = capsule[4];
  const endRadius = capsule[5];
  const alongX = endX - startX;
  const alongY = endY - startY;
  const lengthSquared = alongX * alongX + alongY * alongY || 1;
  // how far along the line the closest point is, 0 to 1
  const position = clamp(
    ((x - startX) * alongX + (y - startY) * alongY) / lengthSquared,
    0,
    1,
  );
  const offsetX = x - startX - alongX * position;
  const offsetY = y - startY - alongY * position;
  const radius = startRadius + (endRadius - startRadius) * position;
  return offsetX * offsetX + offsetY * offsetY < radius * radius;
}

/**
 * Samples the four quarters of a cell.
 *
 * @param column - The cell.
 * @param row - The cell.
 * @param sample - Called with the middle of each quarter, in units.
 * @returns The character for the quarters where it was true, or an empty string
 *   if there were none.
 */
export function quarterCharacter(
  column: number,
  row: number,
  sample: ShapeTest,
): string {
  let mask = 0;
  for (let quarter = 0; quarter < 4; quarter++) {
    const x = column + 0.25 + 0.5 * (quarter & 1);
    const y = (row + 0.25 + 0.5 * (quarter >> 1)) * 2;
    if (sample(x, y)) mask |= 1 << quarter;
  }
  return mask ? QUARTERS.charAt(mask) : "";
}

/**
 * Fills a shape.
 *
 * @param stage - Where to draw.
 * @param bounds - Cells that may be part of it.
 * @param ink - Colour index.
 * @param isInside - The shape.
 */
export function fillShape(
  stage: Stage,
  bounds: CellBounds,
  ink: number,
  isInside: ShapeTest,
): void {
  for (let row = Math.floor(bounds.top); row <= bounds.bottom; row++) {
    for (
      let column = Math.floor(bounds.left);
      column <= bounds.right;
      column++
    ) {
      const character = quarterCharacter(column, row, isInside);
      if (character) stage.set(column, row, character, ink);
    }
  }
}

/**
 * Wraps a stage so that nothing is drawn outside of it.
 *
 * @param stage - The stage.
 * @param columns - Its width.
 * @param rows - Its height.
 * @returns A stage that ignores cells beyond its edges.
 */
export function clipStage(stage: Stage, columns: number, rows: number): Stage {
  return {
    set(column, row, character, ink) {
      const isOnStage =
        column >= 0 && column < columns && row >= 0 && row < rows;
      if (isOnStage) stage.set(column, row, character, ink);
    },
  };
}
