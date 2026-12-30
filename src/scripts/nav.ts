/** The navigation menus, which are <details> and open without a script. */

/** Closes open menus on Escape and on a click elsewhere. */
export function initNavMenus(): void {
  const menus = [
    ...document.querySelectorAll<HTMLDetailsElement>(".nav details"),
  ];
  addEventListener("click", (event) => {
    for (const menu of menus) {
      const isInside =
        event.target instanceof Node && menu.contains(event.target);
      if (!isInside) menu.open = false;
    }
  });
  addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    for (const menu of menus.filter((candidate) => candidate.open)) {
      menu.open = false;
      menu.querySelector("summary")?.focus();
    }
  });
}
