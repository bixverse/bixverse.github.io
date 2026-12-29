/**
 * The crab: one original drawing, made with the ascii.rest kit (MIT,
 * github.com/bas3line/ascii).
 *
 * This is the outside of it: the piece that a player can run and what a page
 * can tell the crab. Its state is in crab-state.ts, its movement in
 * crab-motion.ts, its looks in crab-drawing.ts and the water around it in
 * sea.ts.
 */

import { piece, type KitPiece } from "ascii.rest/kit";

import { drawCrab } from "./crab-drawing.ts";
import { stepCrab } from "./crab-motion.ts";
import {
  createCrabState,
  hopAndSnap,
  kickUpSand,
  releaseBubble,
  startSnap,
  type CrabOptions,
  type CrabState,
} from "./crab-state.ts";
import { PALETTE } from "./inks.ts";
import { createSea, drawSand, drawSea } from "./sea.ts";
import { clamp, clipStage } from "./stage.ts";

/** Longest step of the motion, in seconds; the springs need short ones. */
const MAX_STEP = 0.017;

/** Most time that passes in one frame, however late it is. */
const MAX_FRAME = 0.05;

/** Taps this close together count as one flurry. */
const FLURRY_SECONDS = 1.3;

/** Taps in a flurry that make it dance. */
const FLURRY_TAPS = 3;

/** A crab on its stage. All positions are in stage cells. */
export interface Crab {
  /** What a player runs. */
  piece: KitPiece;
  /** Tells it where the pointer is. It looks there and, with `follow`, walks. */
  point(column: number, row: number, follow: boolean): void;
  /** Tells it that the pointer is gone. */
  leave(): void;
  /** Tells whether a cell is on the crab. */
  isOver(column: number, row: number): boolean;
  /** Makes it crouch, hop and snap both claws. */
  snap(): void;
  /**
   * Taps a cell. On the crab it startles, three quick ones make it dance, and
   * on the playground it pounces there.
   */
  tap(column: number, row: number): void;
  /** Puts the sunglasses on or takes them off, falling unless `instant`. */
  wearGlasses(isOn: boolean, options?: { instant?: boolean }): void;
}

/**
 * Makes a crab and the sea around it.
 *
 * @param options - Size of the stage, seed, and whether it is the playground.
 * @returns The crab. Every frame it draws moves it on.
 */
export function createCrab(options: CrabOptions): Crab {
  const crab = createCrabState(options);
  const sea = createSea(crab, options.seed ?? 1);
  const { columns, groundRow, reach, rows, size } = crab.layout;
  /** Clock times of the current flurry. */
  let taps: number[] = [];

  const spec = {
    name: "crab",
    cols: columns,
    rows,
    fps: 30,
    palette: PALETTE,
  };
  const crabPiece = piece(spec, (time, surface) => {
    const dt = clamp(time - crab.time, 0, MAX_FRAME);
    // the clock starts over after a pause
    if (time < crab.time) taps = [];
    crab.time = time;
    const steps = Math.ceil(dt / MAX_STEP);
    for (let i = 0; i < steps; i++) stepCrab(crab, dt / steps, time);

    const stage = clipStage(surface, columns, rows);
    drawSea(sea, crab, stage, dt, time);
    drawSand(crab, stage, dt);
    drawCrab(crab, stage, time);
  });

  return {
    piece: crabPiece,
    point(column, row, follow) {
      if (crab.pointer) {
        const { x, y } = crab.pointer;
        const distance = Math.hypot(column - x, (row - y) * 2);
        crab.mood.swipe += Math.min(distance, 6);
        if (distance > 1.5) crab.mood.jumpAttempts = 0;
      }
      crab.pointer = { x: column, y: row, follow };
    },
    leave() {
      crab.pointer = null;
      crab.walk.rest = 1.5;
    },
    isOver(column, row) {
      const isAcross = Math.abs(column - crab.body.x) < reach;
      return isAcross && row > groundRow - 12 * size && row <= groundRow + 1;
    },
    snap() {
      hopAndSnap(crab);
    },
    tap(column, row) {
      const recent = taps.filter((tap) => crab.time - tap <= FLURRY_SECONDS);
      taps = [...recent, crab.time];
      if (taps.length >= FLURRY_TAPS) {
        taps = [];
        crab.mood.dance = 2.4;
        crab.mood.isPouncing = false;
        return;
      }
      const isOnBody =
        Math.abs(column - crab.body.x) < 14 * size &&
        row > groundRow - 12 * size;
      if (isOnBody) poke(crab);
      else if (crab.layout.isPlayground) pounce(crab, column, row);
      else hopAndSnap(crab);
    },
    wearGlasses(isOn, { instant = false } = {}) {
      if (instant) {
        const { peek } = crab.glasses;
        crab.glasses = { isOn, isVisible: isOn, y: 0, vy: 0, skew: 0, peek };
      } else if (isOn !== crab.glasses.isOn) {
        dropOrFlickGlasses(crab, isOn);
      }
    },
  };
}

/**
 * Startles the crab with a tap: it jumps and snaps.
 *
 * @param crab - Changed in place.
 */
function poke(crab: CrabState): void {
  const { body, eyes, layout, mood } = crab;
  mood.alarm = 0.8;
  mood.calm = 1.4;
  eyes.pop = 1;
  body.crouchSpeed += 8;
  if (body.y === 0) body.vy = layout.isPlayground ? 26 : 22;
  startSnap(crab, 0);
}

/**
 * Sends the crab to a tapped cell, where sand and bubbles fly up.
 *
 * @param crab - Changed in place; the pointer already leads it there.
 * @param column - The cell.
 * @param row - The cell.
 */
function pounce(crab: CrabState, column: number, row: number): void {
  crab.mood.isPouncing = true;
  kickUpSand(crab, column, 7, 11);
  const bubbleRow = Math.min(row, crab.layout.groundRow - 1);
  for (const offset of [-3, -1, 1, 3]) {
    releaseBubble(crab, column + offset, bubbleRow);
  }
}

/**
 * Lets the sunglasses fall from the top of the stage, or flicks them off.
 *
 * @param crab - Its glasses are changed.
 * @param isOn - Whether they are to be worn.
 */
function dropOrFlickGlasses(crab: CrabState, isOn: boolean): void {
  const { eyes, glasses } = crab;
  glasses.isOn = isOn;
  if (isOn) {
    glasses.isVisible = true;
    glasses.y = Math.max(eyes.topRow, 3);
    glasses.vy = 0;
  } else {
    glasses.y = Math.max(glasses.y, 0.01);
    glasses.vy = 16;
  }
}
