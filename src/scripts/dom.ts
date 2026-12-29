/** Small helpers for the browser scripts. */

/**
 * Finds an element that the page cannot work without.
 *
 * @param root - Where to search.
 * @param selector - CSS selector. The caller names the element type to match.
 * @returns The first match.
 * @throws If nothing matches.
 */
export function requireElement<T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string,
): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`No element matches "${selector}"`);
  return element;
}

/**
 * Creates an element with a class.
 *
 * @param tag - Tag name.
 * @param className - The class.
 * @param text - Text inside.
 * @returns The element, not yet on the page.
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text = "",
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

/**
 * Stores a preference for the next visit.
 *
 * @param key - Name of the preference; the script in the head of Base.astro
 *   reads it before the first paint.
 * @param value - Its value.
 */
export function storePreference(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage can be blocked; the choice then lasts for this page only
  }
}
