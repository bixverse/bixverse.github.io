/** Links to one language of the single-cell page, e.g. /single-cell/#r. */

/** Shows the language that the address names, now and when it changes. */
export function initLanguageLinks(): void {
  showLinkedLanguage();
  addEventListener("hashchange", showLinkedLanguage);
}

/** Selects the linked language; does nothing on pages without the switch. */
function showLinkedLanguage(): void {
  const language = location.hash.slice(1);
  const radios = document.querySelectorAll<HTMLInputElement>(
    'input[name="language"]',
  );
  for (const radio of radios) {
    if (radio.value === language) radio.checked = true;
  }
}
