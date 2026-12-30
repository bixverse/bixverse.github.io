/**
 * Everything about the crab that changes from frame to frame, and the few
 * actions that more than one module sets off.
 *
 * Positions along the stage are in cells. Heights, angles and the crab's own
 * proportions are in crab units: a cell's width times `layout.size`. Times are
 * in seconds.
 */

import { hash } from "ascii.rest/kit";

import { clamp } from "./stage.ts";

///////////////
// Constants //
///////////////

/** Legs on each side. */
export const LEGS_PER_SIDE = 3;

/** Half the angle of a claw's mouth at rest. */
export const CLAW_REST_ANGLE = 0.52;

/** Half the crab's width, claws and feet included. */
const HALF_WIDTH = 24;

/** Most grains of sand in the air at once. */
const MAX_GRAINS = 40;

/** Most bubbles at once. */
const MAX_BUBBLES = 18;

///////////
// Types //
///////////

/** Left or right, as the sign of an offset. */
export type Side = -1 | 1;

/** What is fixed once the stage has a size. */
export interface Layout {
  readonly columns: number;
  readonly rows: number;
  /** Cells per crab unit. */
  readonly size: number;
  /** Row the crab stands on. */
  readonly groundRow: number;
  /** Height of the crab's feet, in units from the top of the stage. */
  readonly floor: number;
  /** Half the crab's width in cells. */
  readonly reach: number;
  /** The playground at the foot of a page; false for the quiet hero. */
  readonly isPlayground: boolean;
  /** Top speed in crab units per second. */
  readonly topSpeed: number;
  /** Acceleration in crab units per second squared. */
  readonly acceleration: number;
}

/** The pointer in stage cells. */
export interface Pointer {
  x: number;
  y: number;
  /** Whether the crab walks to it, or only looks. */
  follow: boolean;
}

/** A foot, planted or on its way. */
export interface Foot {
  x: number;
  from: number;
  to: number;
  /** Progress of the step from 0 to 1; -1 while planted. */
  progress: number;
}

/** A grain of sand or a bubble. */
export interface Particle {
  x: number;
  /** Rows above the ground for sand, row of the stage for bubbles. */
  y: number;
  vx: number;
  vy: number;
  life: number;
}

/** Where the body is and how it moves. */
interface Body {
  x: number;
  vx: number;
  /** Height of a jump. */
  y: number;
  vy: number;
  /** Squash: 0 standing, 1 crouching. A spring, so it can overshoot. */
  crouch: number;
  crouchSpeed: number;
  /** Sideways offset of the shell over the feet. */
  lean: number;
}

/** Where the crab is going. */
interface Walk {
  goal: number;
  isGoing: boolean;
  /** Time left crouching before it sets off. */
  windUp: number;
  /** Time left before it does something by itself. */
  rest: number;
}

/** Both claws. */
interface Claws {
  /** Time since a snap began; -1 when idle. */
  snapTime: number;
  /** The claw that snaps, or 0 for both. */
  snapSide: Side | 0;
  /** 0 lowered, 1 raised. */
  raise: number;
  /** Half the angle of each mouth, left and right. */
  openings: [left: number, right: number];
}

/** Eyes and eyelids. */
interface Eyes {
  /** Where they look, -1 to 1 each way. */
  lookX: number;
  lookY: number;
  /** Where they look when there is nothing to watch. */
  glanceX: number;
  glanceY: number;
  /** Time to the next glance. */
  glanceDelay: number;
  /** Time to the next blink; below 0 they are shut. */
  blinkDelay: number;
  /** How far they shoot up in surprise, 0 to 1. */
  pop: number;
  /** Top row of the eyes in the last frame. */
  topRow: number;
}

/** Reactions to the pointer. */
interface Mood {
  /** Time left with an exclamation mark. */
  alarm: number;
  /** Time left before it can be startled again. */
  calm: number;
  /** Time left dancing. */
  dance: number;
  /** Time left crouching before a jump. */
  jumpDelay: number;
  /** How long the pointer has been held out of reach. */
  hover: number;
  /** Jumps at a pointer out of reach so far. */
  jumpAttempts: number;
  /** Recent pointer movement in cells; it decays. */
  swipe: number;
  /** On its way to where it was tapped. */
  isPouncing: boolean;
  isTickled: boolean;
}

/** The sunglasses of the light page. */
interface Glasses {
  isOn: boolean;
  /** Still drawn while they are flicked away. */
  isVisible: boolean;
  /** Rows above the eyes. */
  y: number;
  vy: number;
  /** Time left sitting crooked. */
  skew: number;
  /** How far they are lifted off the eyes, 0 to 1. */
  peek: number;
}

/** The whole crab, and the particles around it. */
export interface CrabState {
  readonly layout: Layout;
  /** Seeded random numbers from 0 to 1. */
  readonly random: () => number;
  /** Clock of the last frame. */
  time: number;
  body: Body;
  walk: Walk;
  claws: Claws;
  eyes: Eyes;
  mood: Mood;
  glasses: Glasses;
  /** Left feet first, inner to outer. */
  feet: Foot[];
  pointer: Pointer | null;
  sand: Particle[];
  bubbles: Particle[];
}

/** Size of a stage and what is on it. */
export interface CrabOptions {
  columns: number;
  rows: number;
  /** Cells per crab unit; the crab is 48 units wide. */
  size: number;
  /** Seed for everything it does by itself. */
  seed?: number;
  /** Rows of sand under the crab. Any at all make it the playground. */
  sandRows?: number;
}

///////////
// Setup //
///////////

/**
 * Works out the fixed measures of a stage.
 *
 * @param options - The stage.
 * @returns The layout.
 */
function createLayout(options: CrabOptions): Layout {
  const { columns, rows, size, sandRows = 0 } = options;
  const groundRow = rows - 1 - sandRows;
  const isPlayground = sandRows > 0;
  return {
    columns,
    rows,
    size,
    groundRow,
    floor: groundRow * 2 + 1.7,
    reach: HALF_WIDTH * size,
    isPlayground,
    // the playground's crab scuttles, and faster across a wide one
    topSpeed: isPlayground ? clamp(columns / 2.6 / size, 40, 84) : 34,
    acceleration: isPlayground ? 260 : 150,
  };
}

/**
 * Seeds a random number generator.
 *
 * @param seed - The seed.
 * @returns A function that returns the next number from 0 to 1.
 */
function createRandom(seed: number): () => number {
  let count = seed * 977;
  return () => {
    count += 1;
    return hash(count, seed);
  };
}

/**
 * Puts a crab in the middle of a stage, at rest.
 *
 * @param options - The stage.
 * @returns Its state.
 */
export function createCrabState(options: CrabOptions): CrabState {
  const layout = createLayout(options);
  const x = layout.columns / 2;
  const feet = Array.from({ length: LEGS_PER_SIDE * 2 }, (_, leg) => ({
    x: x + footOffset(leg) * layout.size,
    from: 0,
    to: 0,
    progress: -1,
  }));
  return {
    layout,
    random: createRandom(options.seed ?? 1),
    time: 0,
    body: { x, vx: 0, y: 0, vy: 0, crouch: 0, crouchSpeed: 0, lean: 0 },
    walk: { goal: x, isGoing: false, windUp: 0, rest: 1.4 },
    claws: {
      snapTime: -1,
      snapSide: 0,
      raise: 0,
      openings: [CLAW_REST_ANGLE, CLAW_REST_ANGLE],
    },
    eyes: {
      lookX: 0,
      lookY: 0,
      glanceX: 0,
      glanceY: 0,
      glanceDelay: 0,
      blinkDelay: 2,
      pop: 0,
      topRow: layout.rows,
    },
    mood: {
      alarm: 0,
      calm: 0,
      dance: 0,
      jumpDelay: 0,
      hover: 0,
      jumpAttempts: 0,
      swipe: 0,
      isPouncing: false,
      isTickled: false,
    },
    glasses: { isOn: false, isVisible: false, y: 0, vy: 0, skew: 0, peek: 0 },
    feet,
    pointer: null,
    sand: [],
    bubbles: [],
  };
}

/////////////
// Anatomy //
/////////////

/**
 * Tells which side a leg is on.
 *
 * @param leg - Index into the feet.
 * @returns The side.
 */
export function legSide(leg: number): Side {
  return leg < LEGS_PER_SIDE ? -1 : 1;
}

/**
 * Finds the place of a foot at rest.
 *
 * @param leg - Index into the feet.
 * @returns Offset from the body in crab units.
 */
export function footOffset(leg: number): number {
  return legSide(leg) * (11 + 4.6 * (leg % LEGS_PER_SIDE));
}

/////////////
// Actions //
/////////////

/**
 * Kicks up sand.
 *
 * @param crab - Gets the new grains.
 * @param x - Where, in cells.
 * @param count - How many grains.
 * @param strength - How fast they fly up, in rows per second.
 */
export function kickUpSand(
  crab: CrabState,
  x: number,
  count: number,
  strength = 9,
): void {
  const { sand, random } = crab;
  for (let i = 0; i < count && sand.length < MAX_GRAINS; i++) {
    sand.push({
      x,
      y: 0,
      vx: (random() * 2 - 1) * 9,
      vy: strength * (0.4 + random()),
      life: 0.35 + random() * 0.4,
    });
  }
}

/**
 * Lets go of a bubble.
 *
 * @param crab - Gets the new bubble.
 * @param x - Where, in cells.
 * @param y - Row it starts from.
 */
export function releaseBubble(crab: CrabState, x: number, y: number): void {
  const { bubbles, random } = crab;
  if (bubbles.length >= MAX_BUBBLES) return;
  bubbles.push({
    x,
    y,
    vx: random() * 6,
    vy: 2.2 + random() * 2.4,
    life: 1,
  });
}

/**
 * Starts a snap, unless one is under way.
 *
 * @param crab - Its claws are changed.
 * @param side - The claw, or 0 for both.
 */
export function startSnap(crab: CrabState, side: Side | 0): void {
  if (crab.claws.snapTime >= 0) return;
  crab.claws.snapTime = 0;
  crab.claws.snapSide = side;
}

/**
 * Crouches, hops and snaps both claws, unless it is already busy or in the air.
 *
 * @param crab - Its claws and jump are changed.
 */
export function hopAndSnap(crab: CrabState): void {
  const { body, claws, mood } = crab;
  if (claws.snapTime >= 0 || mood.jumpDelay > 0 || body.y !== 0) return;
  startSnap(crab, 0);
  mood.jumpDelay = 0.11;
}
