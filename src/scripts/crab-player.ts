/**
 * Plays the crab across its band.
 *
 * mount() from ascii.rest runs it, only while it is on screen and the tab is
 * visible. While motion is paused, which is how it starts for a visitor who
 * prefers reduced motion, it is held on one frame.
 */

import { mount, type Frame } from "ascii.rest";
import { MAX } from "ascii.rest/kit";

import { createCrab, type Crab } from "../ascii/crab.ts";
import type { CrabOptions } from "../ascii/crab-state.ts";
import { INKS, splitByInk } from "../ascii/inks.ts";
import { initCrabPointer } from "./crab-pointer.ts";
import { createElement } from "./dom.ts";
import { isMotionPaused, onMotionChange } from "./motion.ts";
import { isLightTheme, onThemeChange } from "./theme.ts";

/** Smallest stage that a crab fits on. */
const MIN_COLUMNS = 20;
const MIN_ROWS = 6;

/** Wait before the hero's crab says hello, so it is seen to move at once. */
const HELLO_DELAY_MS = 350;

/** A crab's place on the page, and the crab once it is built. */
export interface CrabPlayer {
  /** The band from Crab.astro. */
  readonly band: HTMLElement;
  /** The playground at the foot of the page, rather than the hero. */
  readonly isPlayground: boolean;
  /** Holds the texts below. */
  readonly screen: HTMLElement;
  /** One text per ink, in the order of `INKS`. */
  readonly layers: readonly HTMLElement[];
  /** Size of a character in pixels. */
  cellWidth: number;
  cellHeight: number;
  columns: number;
  rows: number;
  crab: Crab | null;
  /** Stops the running animation; null while none is running. */
  stop: (() => void) | null;
}

/** Starts every crab on the page. */
export function initCrabs(): void {
  for (const band of document.querySelectorAll<HTMLElement>("[data-crab]")) {
    initCrab(band);
  }
}

/**
 * Sets up one crab. It replaces the still one that the page came with.
 *
 * @param band - The band from Crab.astro.
 */
function initCrab(band: HTMLElement): void {
  const player = createPlayer(band);
  initCrabPointer(player);
  onMotionChange(() => {
    if (isMotionPaused()) stopPlaying(player);
    else startPlaying(player);
  });
  // on the light page the crab wears sunglasses: they drop on, or are simply
  // there when nothing is to move
  onThemeChange(() => {
    const isHeld = player.stop === null;
    player.crab?.wearGlasses(isLightTheme(), { instant: isHeld });
    if (isHeld) drawStill(player);
  });
  // characters can be measured once the font is in
  void document.fonts.ready.then(() => {
    band.append(player.screen);
    rebuild(player);
    new ResizeObserver(() => rebuild(player)).observe(band);
  });
}

/**
 * Creates the elements for a crab.
 *
 * @param band - The band from Crab.astro.
 * @returns A player without a crab, and not yet on the page.
 */
function createPlayer(band: HTMLElement): CrabPlayer {
  const screen = createElement("div", "crab-live");
  const layers = INKS.map((ink) => createElement("pre", `a-${ink}`));
  screen.append(...layers);
  return {
    band,
    isPlayground: band.dataset.crab === "foot",
    screen,
    layers,
    cellWidth: 8,
    cellHeight: 16,
    columns: 0,
    rows: 0,
    crab: null,
    stop: null,
  };
}

//////////////
// Building //
//////////////

/**
 * Builds a new crab if the band has room for another number of characters.
 *
 * @param player - Gets the crab, on its first frame or playing.
 */
function rebuild(player: CrabPlayer): void {
  measureCell(player);
  const { band, cellHeight, cellWidth, isPlayground } = player;
  // the kit throws above MAX
  const columns = Math.min(MAX.cols, Math.floor(band.clientWidth / cellWidth));
  const rows = Math.min(MAX.rows, Math.floor(band.clientHeight / cellHeight));
  const isUnchanged = columns === player.columns && rows === player.rows;
  if (isUnchanged || columns < MIN_COLUMNS || rows < MIN_ROWS) return;

  stopPlaying(player);
  player.columns = columns;
  player.rows = rows;
  player.crab = createCrab(chooseStage(columns, rows, isPlayground));
  // only now, so the still one stays if the crab cannot be built
  band.classList.add("on");
  player.crab.wearGlasses(isLightTheme(), { instant: true });
  if (!isPlayground) setTimeout(() => player.crab?.snap(), HELLO_DELAY_MS);
  drawStill(player);
  startPlaying(player);
}

/**
 * Measures a character of the mono font.
 *
 * @param player - Its cell size is changed.
 */
function measureCell(player: CrabPlayer): void {
  const sample = "0".repeat(20);
  const probe = createElement("span", "", sample);
  player.layers[0]?.append(probe);
  const width = probe.getBoundingClientRect().width / sample.length;
  const height = parseFloat(getComputedStyle(player.screen).lineHeight);
  probe.remove();
  // 0 or NaN while the band is hidden
  player.cellWidth = width || player.cellWidth;
  player.cellHeight = height || player.cellHeight;
}

/**
 * Picks the stage for a band: a crab as large as fits, up to a limit.
 *
 * @param columns - Width of the band in characters.
 * @param rows - Its height in characters.
 * @param isPlayground - Whether it is the one at the foot of the page.
 * @returns Options for the crab.
 */
function chooseStage(
  columns: number,
  rows: number,
  isPlayground: boolean,
): CrabOptions {
  const sizeByWidth = (columns * 0.55) / 48;
  const sizeByHeight = isPlayground
    ? ((rows - 4) * 2) / 28
    : ((rows - 1) * 2) / 27;
  return {
    columns,
    rows,
    size: Math.min(sizeByWidth, sizeByHeight, 1.25),
    seed: isPlayground ? 2 : 1,
    sandRows: isPlayground ? 2 : 0,
  };
}

/////////////
// Playing //
/////////////

/**
 * Starts the animation, unless it runs or motion is paused.
 *
 * @param player - Gets the function that stops it.
 */
function startPlaying(player: CrabPlayer): void {
  const { crab, layers, stop } = player;
  const [firstLayer] = layers;
  if (!crab || !firstLayer || stop || isMotionPaused()) return;

  const renderFrame = createRenderer(player, crab);
  // mount() writes the text a frame returns into the first layer, and the
  // others are written here
  const layeredFrame: Frame = (time) => {
    const texts = renderFrame(time);
    for (const [i, layer] of layers.entries()) {
      const text = texts[i] ?? "";
      if (i > 0 && layer.textContent !== text) layer.textContent = text;
    }
    return texts[0] ?? "";
  };
  const { palette: _palette, ...meta } = crab.piece.meta;
  // motion: isMotionPaused() has already weighed the reduced motion setting
  player.stop = mount(
    firstLayer,
    { meta, default: () => layeredFrame },
    { motion: true },
  );
}

/**
 * Stops the animation on its last frame.
 *
 * @param player - The player.
 */
function stopPlaying(player: CrabPlayer): void {
  player.stop?.();
  player.stop = null;
}

/**
 * Draws a single frame, for when motion is paused.
 *
 * @param player - The player; without a crab nothing happens.
 */
function drawStill(player: CrabPlayer): void {
  if (!player.crab) return;
  const texts = createRenderer(player, player.crab)(0);
  for (const [i, layer] of player.layers.entries()) {
    layer.textContent = texts[i] ?? "";
  }
}

/**
 * Prepares a crab for drawing.
 *
 * @param player - The player, for the size of its stage.
 * @param crab - The crab.
 * @returns A function from the clock to one text per ink.
 */
function createRenderer(
  player: CrabPlayer,
  crab: Crab,
): (time: number) => string[] {
  const frame = crab.piece.default();
  const color = new Uint8Array(player.columns * player.rows);
  return (time) => splitByInk(frame(time, { color }), color);
}
