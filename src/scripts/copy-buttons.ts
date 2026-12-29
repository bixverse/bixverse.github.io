/** Every button that copies a command or a script. */

import { requireElement } from "./dom.ts";

/** How long the button says that it worked. */
const FEEDBACK_MS = 1600;

/**
 * Makes the copy buttons work. `data-copy` holds the id of the element to copy;
 * its `data-text` goes before its visible text.
 */
export function initCopyButtons(): void {
  const buttons = document.querySelectorAll<HTMLElement>("[data-copy]");
  for (const button of buttons) {
    const label = requireElement(button, "[data-copy-label]");
    const idleText = label.textContent;
    button.addEventListener("click", async () => {
      const source = requireElement(document, `#${button.dataset.copy}`);
      const text = source.dataset.text ?? source.textContent;
      label.textContent = (await copyText(text)) ? "Copied" : "Select it";
      setTimeout(() => {
        label.textContent = idleText;
      }, FEEDBACK_MS);
    });
  }
}

/**
 * Copies text to the clipboard.
 *
 * @param text - The text.
 * @returns False if the browser does not allow it.
 */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // no permission, or not a secure page; the button says what to do instead
    return false;
  }
}
