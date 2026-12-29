/**
 * One pause button for everything that moves by itself. The state is
 * `data-motion` on the root element, "playing" or "paused".
 */

import { requireElement, storePreference } from "./dom.ts";

/** Sent to the document when the button is pressed. */
const MOTION_EVENT = "bix:motion";

/**
 * Tells whether motion is paused.
 *
 * @returns True if it is.
 */
export function isMotionPaused(): boolean {
  return document.documentElement.dataset.motion === "paused";
}

/**
 * Calls back whenever motion is paused or resumed.
 *
 * @param callback - Called after the change.
 */
export function onMotionChange(callback: () => void): void {
  document.addEventListener(MOTION_EVENT, callback);
}

/** Makes the pause button in the navigation work. */
export function initMotionToggle(): void {
  const button = requireElement(document, "[data-motion-toggle]");
  button.setAttribute("aria-pressed", String(isMotionPaused()));
  button.addEventListener("click", () => {
    const motion = isMotionPaused() ? "playing" : "paused";
    document.documentElement.dataset.motion = motion;
    button.setAttribute("aria-pressed", String(isMotionPaused()));
    storePreference("motion", motion);
    document.dispatchEvent(new Event(MOTION_EVENT));
  });
}
