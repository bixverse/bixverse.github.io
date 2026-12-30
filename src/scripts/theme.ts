/** The dark and light theme. The state is `data-theme` on the root element. */

import { requireElement, storePreference } from "./dom.ts";

/** Colour of the browser's own frame around the page, by theme. */
const FRAME_COLOURS = { dark: "#02080e", light: "#eef2f6" } as const;

/**
 * Tells whether the light theme is on.
 *
 * @returns True if it is.
 */
export function isLightTheme(): boolean {
  return document.documentElement.dataset.theme === "light";
}

/**
 * Calls back whenever the theme changes.
 *
 * @param callback - Called after the change.
 */
export function onThemeChange(callback: () => void): void {
  new MutationObserver(callback).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}

/** Makes the theme button in the navigation work. */
export function initThemeToggle(): void {
  const button = requireElement(document, "[data-theme-toggle]");
  const frameColour = requireElement<HTMLMetaElement>(
    document,
    "meta[name=theme-color]",
  );
  button.addEventListener("click", () => {
    const theme = isLightTheme() ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    frameColour.content = FRAME_COLOURS[theme];
    storePreference("theme", theme);
  });
}
