/** Links to a benchmark on the hidden side of the CPU/GPU toggle. */

import { requireElement } from "./dom.ts";

/** Shows the side that the address points into, now and when it changes. */
export function initHardwareLinks(): void {
  showLinkedSide();
  addEventListener("hashchange", showLinkedSide);
}

/** Switches to the side of the linked section and scrolls to it. */
function showLinkedSide(): void {
  const id = location.hash.split(/[#/]/).pop() ?? "";
  const target = document.getElementById(id);
  const hardware = target?.closest<HTMLElement>(".hw-side")?.dataset.hw;
  if (!target || !hardware) return;
  const radio = requireElement<HTMLInputElement>(
    document,
    `input[name="hw"][value="${hardware}"]`,
  );
  radio.checked = true;
  target.scrollIntoView();
}
