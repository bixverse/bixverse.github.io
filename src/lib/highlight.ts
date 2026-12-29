/** A small syntax highlighter, enough for the Python, R, Rust and TOML here. */

/**
 * A string, a keyword or a number, each in its own capture group. A dot after
 * a keyword makes it part of a name, as in R's as.character.
 */
const TOKEN =
  /("[^"]*")|\b(import|from|as|use|if|not|for|in)\b(?!\.)|\b(\d+(?:\.\d+)?)\b/g;

/**
 * Escapes text for use between HTML tags.
 *
 * @param text - Plain text.
 * @returns The text with & and < escaped.
 */
export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

/**
 * Wraps the tokens of a piece of code in spans.
 *
 * @param code - Source code.
 * @returns Escaped HTML with the classes tok-s, tok-k and tok-n.
 */
export function highlightCode(code: string): string {
  return escapeHtml(code).replace(
    TOKEN,
    (token: string, string?: string, keyword?: string) => {
      let kind = "n";
      if (string) kind = "s";
      else if (keyword) kind = "k";
      return `<span class="tok-${kind}">${token}</span>`;
    },
  );
}
