/**
 * The sea around the crab.
 *
 * On the playground at the foot of a page it is fish, a snail, weed, coral,
 * bubbles and sand, which answer the pointer and the crab. In the hero it is
 * only hinted at: a few low tufts of weed, a starfish, a small fish or two and
 * the odd bubble, all in the faint ink.
 *
 * Shapes here are in stage units, see stage.ts, not in crab units.
 */

import { hash } from "ascii.rest/kit";

import { approach } from "./crab-motion.ts";
import { kickUpSand, releaseBubble, type CrabState } from "./crab-state.ts";
import { Ink } from "./inks.ts";
import { fillShape, isInCapsule, type Capsule, type Stage } from "./stage.ts";

/** What grows on the playground, over and over from left to right. */
const PLAYGROUND_KINDS = [
  "weed",
  "coral",
  "weed",
  "rock",
  "weed",
  "star",
] as const;

/** Something on the sea bed that does not move from its place. */
interface Fixture {
  kind: "coral" | "rock" | "star";
  x: number;
  /** Counts from the left; seeds its shape. */
  index: number;
}

/** A tuft of weed. */
interface Weed {
  kind: "weed";
  x: number;
  /** Counts from the left; seeds its shape. */
  index: number;
  /** How far the tips are pushed aside, in cells. */
  bend: number;
  /** How far it is pressed down, 0 to 1. */
  flatness: number;
}

type Plant = Fixture | Weed;

/** A fish. */
interface Fish {
  x: number;
  /** Row of its middle. */
  y: number;
  /** Size, 1 is about ten cells long. */
  scale: number;
  /** Cells per second at ease; the sign is the way it swims. */
  speed: number;
  /** Time left fleeing. */
  dart: number;
}

/** The snail on the sand line. */
interface Snail {
  x: number;
  direction: number;
  /** Time left in its shell. */
  hide: number;
}

/** Everything in the sea; sand and bubbles belong to the crab. */
export interface SeaState {
  plants: Plant[];
  fish: Fish[];
  /** Only on the playground. */
  snail: Snail | null;
}

///////////
// Setup //
///////////

/**
 * Fills the sea of a stage.
 *
 * @param crab - The crab it is for; the fish use its random numbers.
 * @param seed - Seed for where the hero's weed stands.
 * @returns The state.
 */
export function createSea(crab: CrabState, seed: number): SeaState {
  const { columns, isPlayground } = crab.layout;
  return {
    fish: createFish(crab),
    plants: isPlayground ? plantPlayground(columns) : plantHero(columns, seed),
    snail: isPlayground ? { x: columns * 0.2, direction: 1, hide: 0 } : null,
  };
}

/**
 * Makes one plant.
 *
 * @param kind - What it is.
 * @param x - Where it stands.
 * @param index - Counts from the left.
 * @returns The plant, upright.
 */
function createPlant(kind: Plant["kind"], x: number, index: number): Plant {
  if (kind === "weed") return { kind, x, index, bend: 0, flatness: 0 };
  return { kind, x, index };
}

/**
 * Plants the playground closely, with everything there is.
 *
 * @param columns - Width of the stage.
 * @returns The plants from left to right.
 */
function plantPlayground(columns: number): Plant[] {
  const plants: Plant[] = [];
  let x = 7;
  while (x < columns - 6) {
    const index = plants.length;
    const kind = PLAYGROUND_KINDS[index % PLAYGROUND_KINDS.length] ?? "weed";
    plants.push(createPlant(kind, x, index));
    x += 13 + Math.floor(hash(index, 6) * 12);
  }
  return plants;
}

/**
 * Plants the hero sparsely, with weed and the odd starfish.
 *
 * @param columns - Width of the stage.
 * @param seed - Seed for the first place.
 * @returns The plants from left to right.
 */
function plantHero(columns: number, seed: number): Plant[] {
  const plants: Plant[] = [];
  let x = 9 + Math.floor(hash(seed, 9) * 6);
  while (x < columns - 6) {
    const index = plants.length;
    plants.push(createPlant(index % 4 === 1 ? "star" : "weed", x, index));
    x += 34 + Math.floor(hash(index, 9) * 30);
  }
  return plants;
}

/**
 * Lets out the fish: two or three on the playground, one fewer in the hero.
 *
 * @param crab - The crab they share the stage with.
 * @returns The fish.
 */
function createFish(crab: CrabState): Fish[] {
  const { columns, isPlayground } = crab.layout;
  const count = (columns > 150 ? 3 : 2) - (isPlayground ? 0 : 1);
  return Array.from({ length: count }, (_, i) => {
    let scale = 1.15 - 0.15 * i;
    if (isPlayground) scale = i === 0 ? 1.45 : 1;
    const swimsLeft = i % 2 === 1;
    return {
      x: swimsLeft ? columns - 14 : 14 + i * 30,
      y: 4 + i * 2,
      scale,
      speed: (swimsLeft ? -1 : 1) * (4 + crab.random() * 3),
      dart: 0,
    };
  });
}

///////////////
// The frame //
///////////////

/**
 * Moves the sea on by a frame and draws it, from the back to the front.
 *
 * @param sea - Changed in place.
 * @param crab - The crab in it; its bubbles move, and new ones may rise.
 * @param stage - Where to draw.
 * @param dt - Time since the last frame.
 * @param time - Clock of the frame.
 */
export function drawSea(
  sea: SeaState,
  crab: CrabState,
  stage: Stage,
  dt: number,
  time: number,
): void {
  drawSeabed(crab, stage);
  for (const plant of sea.plants) drawPlant(plant, crab, stage, dt, time);
  if (sea.snail) drawSnail(sea.snail, crab, stage, dt);
  for (const fish of sea.fish) drawFish(fish, crab, stage, dt, time);
  drawBubbles(crab, stage, dt);
}

/**
 * Draws the ground line and the specks in the sand below it.
 *
 * @param crab - The crab, for the layout.
 * @param stage - Where to draw.
 */
function drawSeabed(crab: CrabState, stage: Stage): void {
  const { columns, groundRow, isPlayground, rows } = crab.layout;
  for (let column = 0; column < columns; column++) {
    stage.set(column, groundRow, "_", isPlayground ? Ink.bed : Ink.dim);
  }
  for (let row = groundRow + 1; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const speck = speckAt(hash(column, row));
      if (speck) stage.set(column, row, speck, Ink.bed);
    }
  }
}

/**
 * Picks the speck of sand for a cell.
 *
 * @param chance - A number from 0 to 1.
 * @returns A character, or an empty string for most cells.
 */
function speckAt(chance: number): string {
  if (chance < 0.012) return "o";
  if (chance < 0.07) return ".";
  if (chance < 0.12) return "'";
  return "";
}

////////////
// Plants //
////////////

/**
 * Height of the sea bed.
 *
 * @param crab - The crab, for the layout.
 * @returns Units from the top of the stage.
 */
function seabedHeight(crab: CrabState): number {
  return crab.layout.groundRow * 2 + 1.6;
}

/**
 * Tells how tall weed grows. The hero's is low, and lower still on a shallow
 * band.
 *
 * @param crab - The crab, for the layout.
 * @returns A factor up to 1.
 */
function weedScale(crab: CrabState): number {
  const { groundRow, isPlayground } = crab.layout;
  return isPlayground ? 1 : Math.min(0.6, groundRow / 40);
}

/**
 * Tells whether the crab is standing in front of a place.
 *
 * @param crab - The crab.
 * @param x - The place.
 * @returns True if it is.
 */
function isCrabNear(crab: CrabState, x: number): boolean {
  return Math.abs(x - crab.body.x) < crab.layout.reach + 2;
}

/**
 * Draws one plant, and lets a bubble rise from it now and then.
 *
 * @param plant - Weed is changed in place.
 * @param crab - The crab, which presses weed down.
 * @param stage - Where to draw.
 * @param dt - Time since the last frame.
 * @param time - Clock of the frame.
 */
function drawPlant(
  plant: Plant,
  crab: CrabState,
  stage: Stage,
  dt: number,
  time: number,
): void {
  switch (plant.kind) {
    case "rock":
      drawRock(plant, crab, stage);
      break;
    case "star":
      drawStar(plant, crab, stage);
      return;
    case "coral":
      drawCoral(plant, crab, stage);
      break;
    case "weed":
      bendWeed(plant, crab, dt);
      drawWeed(plant, crab, stage, time);
      break;
    default: {
      const unknownPlant: never = plant;
      throw new Error(`Unknown plant: ${JSON.stringify(unknownPlant)}`);
    }
  }
  const { groundRow, isPlayground } = crab.layout;
  const bubblesPerSecond = isPlayground ? 0.16 : 0.03;
  if (!isCrabNear(crab, plant.x) && crab.random() < dt * bubblesPerSecond) {
    releaseBubble(crab, plant.x, groundRow - 5 * weedScale(crab));
  }
}

/**
 * Draws a rock with a smaller one leaning on it.
 *
 * @param rock - The rock.
 * @param crab - The crab, for the layout.
 * @param stage - Where to draw.
 */
function drawRock(rock: Fixture, crab: CrabState, stage: Stage): void {
  const { groundRow } = crab.layout;
  const base = seabedHeight(crab);
  const bounds = {
    left: rock.x - 6,
    right: rock.x + 6,
    top: groundRow - 2,
    bottom: groundRow,
  };
  fillShape(stage, bounds, Ink.bed, (x, y) => {
    const dx = x - rock.x;
    const dy = y - base;
    const isOnLarge = (dx / 5.5) ** 2 + (dy / 4) ** 2 < 1;
    const isOnSmall = ((dx - 4) / 3) ** 2 + (dy / 2.4) ** 2 < 1;
    return isOnLarge || isOnSmall;
  });
}

/**
 * Draws a starfish: a circle whose radius swings five times around.
 *
 * @param star - The starfish.
 * @param crab - The crab, for the layout.
 * @param stage - Where to draw.
 */
function drawStar(star: Fixture, crab: CrabState, stage: Stage): void {
  const { groundRow } = crab.layout;
  const base = seabedHeight(crab);
  const bounds = {
    left: star.x - 5,
    right: star.x + 5,
    top: groundRow - 3,
    bottom: groundRow,
  };
  fillShape(stage, bounds, Ink.dim, (x, y) => {
    const dx = x - star.x;
    const dy = y - base + 3.4;
    const radius = 2.9 + 1.7 * Math.cos(5 * Math.atan2(dx, -dy));
    return Math.hypot(dx, dy) < radius;
  });
}

/**
 * Draws a coral: a trunk with a forked branch on each side.
 *
 * @param coral - The coral.
 * @param crab - The crab, for the layout.
 * @param stage - Where to draw.
 */
function drawCoral(coral: Fixture, crab: CrabState, stage: Stage): void {
  const { groundRow } = crab.layout;
  const base = seabedHeight(crab);
  const height = 7 + 3 * hash(coral.index, 8);
  const branches: Capsule[] = [
    [0, 0, 0, -height, 1, 0.7],
    [0, -height * 0.3, -4, -height * 0.6, 0.8, 0.7],
    [-4, -height * 0.6, -4.2, -height * 0.95, 0.7, 0.6],
    [0, -height * 0.5, 3.6, -height * 0.75, 0.8, 0.7],
    [3.6, -height * 0.75, 4, -height * 1.15, 0.7, 0.6],
  ];
  const bounds = {
    left: coral.x - 6,
    right: coral.x + 6,
    top: groundRow - height * 0.6 - 1,
    bottom: groundRow,
  };
  fillShape(stage, bounds, Ink.bed, (x, y) =>
    branches.some((branch) => isInCapsule(x - coral.x, y - base, branch)),
  );
}

/**
 * Bends weed away from the pointer and out of the crab's way, presses it down
 * as the crab passes, and lets it swing back.
 *
 * @param weed - Changed in place.
 * @param crab - The crab, and the pointer it hears.
 * @param dt - Time since the last frame.
 */
function bendWeed(weed: Weed, crab: CrabState, dt: number): void {
  const { body, pointer } = crab;
  const isNear = isCrabNear(crab, weed.x);
  let bend = 0;
  if (isNear) {
    bend = (Math.sign(weed.x - body.x) || 1) * 5;
  } else if (pointer && Math.abs(weed.x - pointer.x) < 9 && pointer.y > 1) {
    bend = (Math.sign(weed.x - pointer.x) || 1) * 7;
  }
  weed.bend = approach(weed.bend, bend, 7, dt);
  weed.flatness = approach(weed.flatness, isNear ? 0.75 : 0, 9, dt);
}

/**
 * Draws a tuft of two or three stalks.
 *
 * @param weed - The tuft.
 * @param crab - The crab, for the layout.
 * @param stage - Where to draw.
 * @param time - Clock of the frame, for the sway.
 */
function drawWeed(
  weed: Weed,
  crab: CrabState,
  stage: Stage,
  time: number,
): void {
  const { groundRow } = crab.layout;
  const base = seabedHeight(crab);
  const stalks = weed.index % 4 ? 2 : 3;
  for (let stalk = 0; stalk < stalks; stalk++) {
    const fullHeight = 9 + 13 * hash(weed.index * 5 + stalk, 7);
    const height = fullHeight * (1 - weed.flatness) * weedScale(crab);
    const foot = weed.x + (stalk - 0.5) * 5;
    const top = Math.floor((base - height) / 2);
    for (let row = top; row <= groundRow; row++) {
      // each half row has its own middle and leaves
      const upper = weedSpan(
        weed,
        stalk,
        foot,
        height,
        base - row * 2 - 0.5,
        time,
      );
      const lower = weedSpan(
        weed,
        stalk,
        foot,
        height,
        base - row * 2 - 1.5,
        time,
      );
      const bounds = {
        left: foot - 14,
        right: foot + 14,
        top: row,
        bottom: row,
      };
      fillShape(stage, bounds, Ink.bed, (x, y) => {
        const [left, right] = y % 2 > 1 ? lower : upper;
        return x > left && x < right;
      });
    }
  }
}

/**
 * Finds the edges of a stalk of weed at one height, leaves included. The leaves
 * grow left and right by turns.
 *
 * @param weed - The tuft.
 * @param stalk - Index of the stalk in it.
 * @param foot - Where the stalk stands.
 * @param height - How tall it is.
 * @param y - Height above the sea bed.
 * @param time - Clock of the frame, for the sway.
 * @returns Left and right edge; left is past right above the tip.
 */
function weedSpan(
  weed: Weed,
  stalk: number,
  foot: number,
  height: number,
  y: number,
  time: number,
): [left: number, right: number] {
  const share = y / height;
  if (share > 1) return [1, 0];
  const sway =
    Math.sin(time * 1.1 + weed.index + stalk - y * 0.28) * (0.3 + 1.3 * share);
  const middle = foot + weed.bend * share * share + sway;
  const leaf = Math.sin(y * 1.05 + stalk * 2);
  const taper = 1 - share * 0.6;
  return [
    middle - 0.45 - 1.7 * Math.max(0, leaf) * taper,
    middle + 0.45 + 1.7 * Math.max(0, -leaf) * taper,
  ];
}

/////////////
// Animals //
/////////////

/**
 * Moves the snail along the sand line and draws it. It pulls into its shell
 * when the crab or the pointer comes close.
 *
 * @param snail - Changed in place.
 * @param crab - The crab, and the pointer it hears.
 * @param stage - Where to draw.
 * @param dt - Time since the last frame.
 */
function drawSnail(
  snail: Snail,
  crab: CrabState,
  stage: Stage,
  dt: number,
): void {
  const { body, layout, pointer } = crab;
  const { columns, groundRow, reach } = layout;
  const isPointerNear =
    pointer !== null &&
    Math.abs(snail.x - pointer.x) < 8 &&
    pointer.y > groundRow - 5;
  const isScared = Math.abs(snail.x - body.x) < reach + 3 || isPointerNear;
  snail.hide = isScared ? 0.8 : snail.hide - dt;
  const isOut = snail.hide <= 0;
  if (isOut) {
    snail.x += snail.direction * dt * 1.4;
    if (snail.x < 7 || snail.x > columns - 8) snail.direction *= -1;
  }

  const { direction } = snail;
  const base = seabedHeight(crab);
  const bounds = {
    left: snail.x - 8,
    right: snail.x + 8,
    top: groundRow - 3,
    bottom: groundRow,
  };
  fillShape(stage, bounds, Ink.dim, (x, y) => {
    const along = (x - snail.x) * direction;
    const height = base - y;
    const isOnShell =
      ((along + 0.5) / 3) ** 2 + ((height - 2.6) / 2.7) ** 2 < 1;
    if (isOnShell || !isOut) return isOnShell;
    const isOnFoot = height > 0 && height < 1.1 && along > -4.5 && along < 5;
    const isOnHead = height > 0 && height < 3.6 && along > 4 && along < 5.2;
    return isOnFoot || isOnHead;
  });
  const swirl = Math.round(snail.x - 0.5 * direction - 0.5);
  stage.set(swirl, groundRow - 1, "@", Ink.body);
}

/**
 * Moves a fish and draws it, behind the crab.
 *
 * @param fish - Changed in place.
 * @param crab - The crab, and the pointer it hears.
 * @param stage - Where to draw.
 * @param dt - Time since the last frame.
 * @param time - Clock of the frame.
 */
function drawFish(
  fish: Fish,
  crab: CrabState,
  stage: Stage,
  dt: number,
  time: number,
): void {
  swim(fish, crab, dt);

  const { body, layout } = crab;
  const { isPlayground, reach } = layout;
  const { scale } = fish;
  const direction = Math.sign(fish.speed);
  const length = 6 * scale;
  const middle = fish.y * 2 + Math.sin(time * 1.3 + fish.speed) * 0.8;
  const tailBeat = fish.dart > 0 ? 26 : 7;
  const wag = Math.sin(time * tailBeat + fish.speed) * 0.7;
  const behindCrab: Stage = {
    set(column, row, character, ink) {
      if (Math.abs(column - body.x) > reach) {
        stage.set(column, row, character, ink);
      }
    },
  };
  const bounds = {
    left: fish.x - length - 1,
    right: fish.x + length + 1,
    top: middle / 2 - 3,
    bottom: middle / 2 + 3,
  };
  const ink = isPlayground ? Ink.dim : Ink.bed;
  fillShape(behindCrab, bounds, ink, (x, y) => {
    const along = ((x - fish.x) * direction) / scale;
    const across = (y - middle) / scale;
    const isOnBody = (along / 4.2) ** 2 + (across / 2.2) ** 2 < 1;
    const isOnTail =
      along < -3 &&
      along > -6.4 &&
      Math.abs(across - wag) < 0.5 + (-3 - along) * 0.75;
    return isOnBody || isOnTail;
  });
  behindCrab.set(
    Math.floor(fish.x + direction * 2.3 * scale),
    Math.floor((middle - 0.4) / 2),
    "o",
    isPlayground ? Ink.eyes : Ink.body,
  );
}

/**
 * Moves a fish across the open water. It flees the pointer and the crab, ahead
 * of the crab if that runs, and turns back rather than swim into it.
 *
 * @param fish - Changed in place.
 * @param crab - The crab, and the pointer it hears.
 * @param dt - Time since the last frame.
 */
function swim(fish: Fish, crab: CrabState, dt: number): void {
  const { body, layout, pointer, random } = crab;
  const { columns, groundRow, reach } = layout;
  const length = 6 * fish.scale;
  const isCrabClose = Math.abs(fish.x - body.x) < reach + length + 3;
  const isPointerClose =
    pointer !== null &&
    Math.abs(fish.x - pointer.x) < 6 + length &&
    Math.abs(fish.y - pointer.y) < 4;

  if (isCrabClose || isPointerClose) {
    const threat = isCrabClose || !pointer ? body.x : pointer.x;
    if (fish.dart <= 0 && isPointerClose) {
      releaseBubble(crab, fish.x, fish.y - 1);
    }
    fish.dart = 0.6;
    fish.speed = Math.abs(fish.speed) * (fish.x < threat ? -1 : 1);
  }
  fish.dart -= dt;

  let pace = Math.abs(fish.speed);
  if (fish.dart > 0) {
    pace = Math.max(pace * 5, isCrabClose ? Math.abs(body.vx) * 1.2 : 0);
  }
  fish.x += Math.sign(fish.speed) * pace * dt;

  if (fish.x < -length - 2 || fish.x > columns + length + 2) {
    // gone; back from the side the crab is further from
    const entersLeft = body.x > columns / 2;
    fish.x = entersLeft ? -length - 1 : columns + length + 1;
    fish.speed = Math.abs(fish.speed) * (entersLeft ? 1 : -1);
    fish.dart = 0;
    // low enough that the tail fin stays on the stage
    fish.y = 1.5 + 2 * fish.scale + random() * Math.max(1, groundRow - 11);
  }
}

///////////////
// Particles //
///////////////

/**
 * Lets the bubbles rise and wobble, and draws them behind the crab. The pointer
 * pops one it touches.
 *
 * @param crab - Its bubbles are changed.
 * @param stage - Where to draw.
 * @param dt - Time since the last frame.
 */
function drawBubbles(crab: CrabState, stage: Stage, dt: number): void {
  const { body, bubbles, eyes, layout, pointer } = crab;
  const { groundRow, isPlayground, reach } = layout;
  // from the end, so that removing one does not skip another
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const bubble = bubbles[i];
    if (!bubble) continue;
    if (bubble.life < 1) {
      bubble.life -= dt * 5;
      if (bubble.life <= 0) {
        bubbles.splice(i, 1);
        continue;
      }
    } else {
      bubble.y -= bubble.vy * dt;
      const isTouched =
        pointer !== null &&
        Math.abs(bubble.x - pointer.x) < 2 &&
        Math.abs(bubble.y - pointer.y) < 1.5;
      if (bubble.y < 0.5 || isTouched) bubble.life = 0.99;
    }

    const column = Math.round(bubble.x + Math.sin(bubble.y * 1.3 + bubble.vx));
    const row = Math.round(bubble.y);
    const isHidden =
      Math.abs(column - body.x) <= reach && row >= eyes.topRow - 3;
    if (isHidden) continue;
    if (bubble.life < 1) {
      stage.set(column, row, "*", Ink.body);
    } else {
      const isSmall = groundRow - bubble.y < 4;
      const ink = isPlayground ? Ink.dim : Ink.bed;
      stage.set(column, row, isSmall ? "." : "o", ink);
    }
  }
}

/**
 * Moves and draws the sand in the air, kicked up by feet, landings, taps and a
 * pointer dragged along the bed.
 *
 * @param crab - Its sand is changed.
 * @param stage - Where to draw.
 * @param dt - Time since the last frame.
 */
export function drawSand(crab: CrabState, stage: Stage, dt: number): void {
  const { layout, mood, pointer, random, sand } = crab;
  const { groundRow, isPlayground } = layout;
  const isDragged =
    isPlayground &&
    pointer !== null &&
    pointer.y >= groundRow - 1 &&
    mood.swipe > 1;
  if (isDragged && random() < dt * 30) kickUpSand(crab, pointer.x, 1, 6);

  // from the end, so that removing one does not skip another
  for (let i = sand.length - 1; i >= 0; i--) {
    const grain = sand[i];
    if (!grain) continue;
    grain.x += grain.vx * dt;
    grain.y += grain.vy * dt;
    grain.vy -= 30 * dt;
    grain.life -= dt;
    if (grain.life <= 0 || grain.y < 0) {
      sand.splice(i, 1);
      continue;
    }
    let character = ".";
    if (grain.y > 1.5) character = "'";
    else if (grain.life > 0.3) character = ":";
    const row = groundRow - Math.round(grain.y);
    stage.set(Math.round(grain.x), row, character, Ink.dim);
  }
}
