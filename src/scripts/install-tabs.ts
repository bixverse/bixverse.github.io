/** The language tabs over the install command, see Install.astro. */

import { splitCommand } from "../lib/text.ts";
import { createElement, requireElement } from "./dom.ts";

/** Makes the tabs of every install box on the page work. */
export function initInstallTabs(): void {
  for (const box of document.querySelectorAll<HTMLElement>("[data-install]")) {
    initBox(box);
  }
}

/**
 * Makes the tabs of one box work, by click and by arrow keys.
 *
 * @param box - The box.
 */
function initBox(box: HTMLElement): void {
  const tabs = [...box.querySelectorAll<HTMLElement>("[role=tab]")];
  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener("click", () => selectTab(box, tabs, tab));
    tab.addEventListener("keydown", (event) => {
      const target = tabForKey(event.key, i, tabs);
      if (!target) return;
      event.preventDefault();
      selectTab(box, tabs, target);
      target.focus();
    });
  }
}

/**
 * Finds the tab that a key leads to. The arrows wrap around at the ends.
 *
 * @param key - Name of the key.
 * @param current - Index of the tab that has the focus.
 * @param tabs - All tabs.
 * @returns The tab, or undefined if the key does something else.
 */
function tabForKey(
  key: string,
  current: number,
  tabs: readonly HTMLElement[],
): HTMLElement | undefined {
  switch (key) {
    case "ArrowRight":
      return tabs[(current + 1) % tabs.length];
    case "ArrowLeft":
      return tabs.at(current - 1);
    case "Home":
      return tabs[0];
    case "End":
      return tabs.at(-1);
    default:
      return undefined;
  }
}

/**
 * Selects a tab and shows its command.
 *
 * @param box - The box they are in.
 * @param tabs - All tabs.
 * @param selected - The one to select.
 */
function selectTab(
  box: HTMLElement,
  tabs: readonly HTMLElement[],
  selected: HTMLElement,
): void {
  for (const tab of tabs) {
    tab.setAttribute("aria-selected", String(tab === selected));
    tab.tabIndex = tab === selected ? 0 : -1;
  }
  const parts = splitCommand(selected.dataset.cmd ?? "").map(
    ({ text, unbroken }) =>
      unbroken ? createElement("span", "flag", text) : text,
  );
  requireElement(box, "[data-out]").replaceChildren(...parts);
  requireElement(box, "[role=tabpanel]").setAttribute(
    "aria-labelledby",
    selected.id,
  );
}
