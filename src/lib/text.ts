/** Text helpers for the pages. */

/**
 * Keeps figures and their units together at a line end.
 *
 * @param text - Plain text.
 * @returns The text with non-breaking spaces before s, min, h, GB and GiB.
 */
export function keepUnits(text: string): string {
  return text.replace(/(\d) (s|min|h|GB|GiB)\b/g, "$1\u00a0$2");
}

/** A piece of a command line. */
export interface CommandPart {
  text: string;
  /** A flag or a hyphenated name, which must not break across lines. */
  unbroken: boolean;
}

/**
 * Splits a command into the parts that may wrap and those that may not.
 *
 * @param command - The command line.
 * @returns Its parts in order; joined, their texts are the command.
 */
export function splitCommand(command: string): CommandPart[] {
  // split() with a capture group returns the matches at the odd positions
  return command
    .split(/(--\S+|\w+(?:-\w+)+)/)
    .map((text, i) => ({ text, unbroken: i % 2 === 1 }));
}
