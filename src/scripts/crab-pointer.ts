/**
 * Tells the crab about the pointer.
 *
 * The band takes no pointer events, so that a finger scrolls the page over it.
 * The crab hears them from the window instead. A mouse always leads it. A
 * finger does so only once it is clear that it is not scrolling: a sideways
 * drag leads the crab, a tap is a tap.
 */

import type { CrabPlayer } from "./crab-player.ts";

/** Pixels a finger moves sideways before it leads the crab. */
const DRAG_DISTANCE = 8;

/** Pixels a finger may move and still tap. */
const TAP_DISTANCE = 10;

/** Time until the crab forgets a finger that has been lifted. */
const FORGET_DELAY_MS = 2600;

/** A finger on the screen. */
interface Touch {
  startX: number;
  startY: number;
  /** Whether it has started to lead the crab. */
  isLeading: boolean;
}

/** What the listeners share. */
interface PointerInput {
  readonly player: CrabPlayer;
  /** The crab walks to a pointer at the height of this element. */
  readonly zone: Element;
  /** Shows the hand cursor. */
  readonly cursorTarget: HTMLElement;
  touch: Touch | null;
  /** Timer after which a finger is forgotten. */
  forgetTimer: number | undefined;
}

/**
 * Starts listening for a crab.
 *
 * @param player - The crab's player.
 */
export function initCrabPointer(player: CrabPlayer): void {
  const { band, isPlayground } = player;
  const section = band.closest<HTMLElement>("section") ?? band;
  const input: PointerInput = {
    player,
    zone: isPlayground ? band : section,
    cursorTarget: isPlayground ? (band.parentElement ?? band) : section,
    touch: null,
    forgetTimer: undefined,
  };
  const passive = { passive: true };
  addEventListener("pointermove", (e) => handleMove(input, e), passive);
  addEventListener("pointerdown", (e) => handleDown(input, e), passive);
  addEventListener("pointerup", (e) => handleUp(input, e), passive);
  addEventListener("pointercancel", (event) => {
    if (event.isPrimary) input.touch = null;
  });
  document.documentElement.addEventListener("pointerleave", (event) => {
    // a lifted finger leaves at once too; the timer handles that one
    if (event.pointerType === "mouse") player.crab?.leave();
  });
}

///////////////
// Listeners //
///////////////

/** Leads the crab with the mouse, or with a finger that drags sideways. */
function handleMove(input: PointerInput, event: PointerEvent): void {
  if (event.pointerType === "mouse") {
    updateCursor(input, event);
    pointCrab(input, event);
    return;
  }
  const { touch } = input;
  if (!touch || !event.isPrimary) return;
  const dx = Math.abs(event.clientX - touch.startX);
  const dy = Math.abs(event.clientY - touch.startY);
  if (dx > DRAG_DISTANCE && dx > dy) touch.isLeading = true;
  if (touch.isLeading) pointCrab(input, event);
}

/** Taps with the mouse, or notes where a finger came down. */
function handleDown(input: PointerInput, event: PointerEvent): void {
  if (!input.player.stop || !event.isPrimary) return;
  const isInZone = isAtZoneHeight(input, event);
  if (event.pointerType === "mouse") {
    pointCrab(input, event);
    if (isInZone) tapCrab(input, event);
  } else {
    input.touch = isInZone
      ? { startX: event.clientX, startY: event.clientY, isLeading: false }
      : null;
  }
}

/** Taps with a finger that is lifted about where it came down. */
function handleUp(input: PointerInput, event: PointerEvent): void {
  const { player, touch } = input;
  if (event.pointerType === "mouse" || !event.isPrimary || !touch) return;
  const distance = Math.hypot(
    event.clientX - touch.startX,
    event.clientY - touch.startY,
  );
  if (player.stop && distance < TAP_DISTANCE && !touch.isLeading) {
    pointCrab(input, event);
    tapCrab(input, event);
  }
  input.touch = null;
}

/////////////
// Helpers //
/////////////

/**
 * Finds the stage cell under the pointer.
 *
 * @param player - The player.
 * @param event - The pointer.
 * @returns Column and row, with fractions, and possibly off the stage.
 */
function cellAt(
  player: CrabPlayer,
  event: PointerEvent,
): [column: number, row: number] {
  const bounds = player.screen.getBoundingClientRect();
  return [
    (event.clientX - bounds.left) / player.cellWidth,
    (event.clientY - bounds.top) / player.cellHeight,
  ];
}

/** Tells whether the pointer is level with the crab's zone. */
function isAtZoneHeight(input: PointerInput, event: PointerEvent): boolean {
  const bounds = input.zone.getBoundingClientRect();
  return event.clientY >= bounds.top && event.clientY <= bounds.bottom;
}

/** Shows the hand cursor where a click does something. */
function updateCursor(input: PointerInput, event: PointerEvent): void {
  const { cursorTarget, player } = input;
  const { crab, isPlayground, stop } = player;
  const isOverTarget = isPlayground
    ? isAtZoneHeight(input, event)
    : crab?.isOver(...cellAt(player, event));
  cursorTarget.style.cursor = stop && isOverTarget ? "pointer" : "";
}

/** Points the crab at the pointer, and lets it forget a finger after a while. */
function pointCrab(input: PointerInput, event: PointerEvent): void {
  const { player } = input;
  clearTimeout(input.forgetTimer);
  const follow = isAtZoneHeight(input, event);
  player.crab?.point(...cellAt(player, event), follow);
  if (event.pointerType !== "mouse") {
    input.forgetTimer = window.setTimeout(() => {
      player.crab?.leave();
    }, FORGET_DELAY_MS);
  }
}

/** Taps the crab's stage at the pointer. */
function tapCrab(input: PointerInput, event: PointerEvent): void {
  const { player } = input;
  player.crab?.tap(...cellAt(player, event));
}
