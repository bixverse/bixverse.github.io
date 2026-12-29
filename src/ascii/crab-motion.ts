/**
 * How the crab moves: one short time step at a time, each part of the body in
 * its own function. All of them change the state they are given.
 *
 * The order of the parts matters. They share one random number generator, and
 * later parts read what earlier ones changed.
 */

import {
  CLAW_REST_ANGLE,
  LEGS_PER_SIDE,
  footOffset,
  hopAndSnap,
  kickUpSand,
  releaseBubble,
  startSnap,
  type CrabState,
  type Foot,
} from "./crab-state.ts";
import { clamp } from "./stage.ts";

/** Downward pull on a jump, in crab units per second squared. */
const GRAVITY = 75;

/** Stiffness and damping of the squash spring. */
const CROUCH_STIFFNESS = 300;
const CROUCH_DAMPING = 17;

/** How long a leg takes for a step at walking pace. */
const STEP_SECONDS = 0.1;

/** How long a claw takes to open and close once. */
const SNAP_PERIOD = 0.19;

/** Length of a snap: three periods. */
const SNAP_SECONDS = 0.57;

/** Jumps at a pointer that is held out of reach before it gives up. */
const MAX_JUMP_ATTEMPTS = 3;

/** The way to the goal, worked out once per step. */
interface Route {
  /** Distance in cells, negative to the left. */
  gap: number;
  /** -1, 0 or 1. */
  direction: number;
  /** How far from the middle of the stage the crab may go, in cells. */
  span: number;
}

/**
 * Moves the crab on by a short step.
 *
 * @param crab - Changed in place.
 * @param dt - Length of the step in seconds; above about 0.02 the springs get
 *   unstable.
 * @param time - Clock of the frame.
 */
export function stepCrab(crab: CrabState, dt: number, time: number): void {
  const route = chooseGoal(crab, dt);
  startOrStop(crab, route);
  stepDance(crab, dt);
  reactToPointer(crab, dt);
  stepWalk(crab, route, dt);
  stepJump(crab, route, dt, time);
  for (const [leg, foot] of crab.feet.entries()) {
    stepFoot(crab, foot, leg, dt);
  }
  stepEyes(crab, route, dt);
  stepGlasses(crab, dt);
  stepClaws(crab, dt, time);
}

/**
 * Moves a value towards a target, by a share of the distance.
 *
 * @param value - Where it is.
 * @param target - Where it should be.
 * @param rate - Share per second, for short steps.
 * @param dt - Length of the step.
 * @returns The new value; it never overshoots.
 */
export function approach(
  value: number,
  target: number,
  rate: number,
  dt: number,
): number {
  return value + (target - value) * Math.min(1, dt * rate);
}

/////////////
// Walking //
/////////////

/**
 * Decides where to go: to the pointer, or after a rest wherever it likes.
 *
 * @param crab - Its goal is changed; left alone it may snap or dance instead.
 * @param dt - Length of the step.
 * @returns The way there.
 */
function chooseGoal(crab: CrabState, dt: number): Route {
  const { body, claws, layout, mood, pointer, random, walk } = crab;
  const middle = layout.columns / 2;
  const span = Math.max(0, middle - layout.reach);

  if (pointer?.follow) {
    walk.goal = pointer.x;
  } else if (mood.dance <= 0) {
    walk.rest -= dt;
    if (walk.rest <= 0) {
      walk.rest = 2.2 + random() * 2.6;
      const whim = random();
      if (whim < 0.3 && claws.snapTime < 0) {
        startSnap(crab, random() < 0.5 ? -1 : 1);
      } else if (whim < 0.42) {
        mood.dance = 1;
      } else {
        walk.goal = middle + (random() * 2 - 1) * span;
      }
    }
  }
  walk.goal = clamp(walk.goal, middle - span, middle + span);
  const gap = walk.goal - body.x;
  return { gap, direction: Math.sign(gap), span };
}

/**
 * Sets off after a short crouch, and stops at the goal.
 *
 * @param crab - Its walk is changed; at the end of a pounce it snaps.
 * @param route - The way to the goal.
 */
function startOrStop(crab: CrabState, route: Route): void {
  const { body, layout, mood, walk } = crab;
  const { size } = layout;
  const distance = Math.abs(route.gap);
  if (!walk.isGoing && distance > 3.5 * size) {
    walk.isGoing = true;
    walk.windUp = 0.13;
  }
  if (walk.isGoing && distance < 1.2 * size && Math.abs(body.vx) < 5 * size) {
    walk.isGoing = false;
    body.crouchSpeed += 4;
    kickUpSand(crab, body.x + route.direction * 15 * size, 2, 5);
  }
  if (mood.isPouncing && !walk.isGoing && distance < 3.5 * size) {
    mood.isPouncing = false;
    hopAndSnap(crab);
  }
}

/**
 * Speeds up, brakes and moves along the ground.
 *
 * @param crab - Its body is changed.
 * @param route - The way to the goal.
 * @param dt - Length of the step.
 */
function stepWalk(crab: CrabState, route: Route, dt: number): void {
  const { body, layout, walk } = crab;
  const { acceleration, columns, size, topSpeed } = layout;
  const { gap, span } = route;
  if (walk.windUp > 0) walk.windUp -= dt;

  // no faster than it can brake
  const maxSpeed = Math.min(
    topSpeed * size,
    Math.sqrt(1.6 * acceleration * size * Math.abs(gap)),
  );
  const isMoving = walk.isGoing && walk.windUp <= 0;
  const wanted = isMoving ? clamp(gap * 6, -maxSpeed, maxSpeed) : 0;
  const maxChange = acceleration * size * dt;
  body.vx += clamp(wanted - body.vx, -maxChange, maxChange);
  body.x = clamp(
    body.x + body.vx * dt,
    Math.min(body.x, columns / 2 - span),
    Math.max(body.x, columns / 2 + span),
  );
}

/**
 * Moves one foot. It stays planted until the body has left it behind, then
 * steps a little past its place.
 *
 * @param crab - Its sand may be kicked up.
 * @param foot - Changed in place.
 * @param leg - Index of the foot.
 * @param dt - Length of the step.
 */
function stepFoot(crab: CrabState, foot: Foot, leg: number, dt: number): void {
  const { body, feet, layout, random, walk } = crab;
  const { size } = layout;
  const home = body.x + footOffset(leg) * size;
  const speed = Math.abs(body.vx);

  if (body.y > 0.4) {
    foot.x = home;
    foot.progress = -1;
    return;
  }
  if (foot.progress >= 0) {
    // quicker steps at a scuttle
    foot.progress += (dt / STEP_SECONDS) * Math.max(1, speed / (34 * size));
    foot.x = foot.from + (foot.to - foot.from) * Math.min(1, foot.progress);
    if (foot.progress >= 1) {
      foot.progress = -1;
      if (speed > 12 * size && random() < 0.4) kickUpSand(crab, foot.x, 1, 5);
    }
    return;
  }

  const distance = Math.abs(home - foot.x);
  const opposite = feet[(leg + LEGS_PER_SIDE) % feet.length];
  const neighbour = feet[leg % LEGS_PER_SIDE ? leg - 1 : leg + 1];
  const isNeighbourDown = !neighbour || neighbour.progress < 0;
  const isOppositeDown = !opposite || opposite.progress < 0;
  const isDue =
    distance > 3 * size &&
    isNeighbourDown &&
    (isOppositeDown || distance > 6 * size);
  const isLate = distance > 5.5 * size;
  if (
    isDue ||
    isLate ||
    // standing still, it tidies its feet up one by one
    (!walk.isGoing &&
      distance > 0.6 * size &&
      isNeighbourDown &&
      random() < dt * 9)
  ) {
    foot.from = foot.x;
    foot.to = home + clamp(body.vx * 0.11, -3 * size, 3 * size);
    foot.progress = 0;
  }
}

///////////////////////////
// Jumping and reactions //
///////////////////////////

/**
 * Dances: small hops, the claws snapping in turn.
 *
 * @param crab - Changed in place.
 * @param dt - Length of the step.
 */
function stepDance(crab: CrabState, dt: number): void {
  const { body, claws, mood } = crab;
  if (mood.dance <= 0) return;
  mood.dance -= dt;
  if (body.y !== 0 || mood.jumpDelay > 0) return;
  body.vy = 10;
  claws.snapSide = claws.snapSide > 0 ? -1 : 1;
  claws.snapTime = 0;
}

/**
 * Answers the pointer. A fast pass over the crab startles it, a rub tickles it,
 * and one held out of reach is jumped at.
 *
 * @param crab - Its mood is changed; it may jump.
 * @param dt - Length of the step.
 */
function reactToPointer(crab: CrabState, dt: number): void {
  const { body, claws, eyes, layout, mood, pointer, walk } = crab;
  const { floor, reach, size } = layout;
  mood.swipe *= Math.exp(-6 * dt);
  mood.calm -= dt;
  mood.alarm -= dt;
  eyes.pop = Math.max(0, eyes.pop - dt * 1.6);

  const distance = pointer ? Math.abs(pointer.x - body.x) : Infinity;
  const height = pointer ? (floor - pointer.y * 2) / size : 0;
  const isStanding = !walk.isGoing && body.y === 0;
  mood.isTickled =
    distance < 11 * size &&
    height > 1 &&
    height < 15 &&
    isStanding &&
    mood.swipe > 0.4;

  const isOverCrab = distance < reach && height > 0 && height < 28;
  if (isOverCrab && mood.swipe > 22 && mood.calm <= 0) {
    mood.calm = 1.4;
    mood.alarm = 0.7;
    eyes.pop = 1;
    body.crouchSpeed += 6;
    if (body.y === 0) body.vy = 15;
  }

  const isOutOfReach = distance < 7 * size && height > 21;
  if (isOutOfReach && isStanding) {
    mood.hover += dt;
    if (
      mood.hover > 0.5 &&
      mood.jumpAttempts < MAX_JUMP_ATTEMPTS &&
      mood.jumpDelay <= 0 &&
      claws.snapTime < 0
    ) {
      mood.hover = -0.6;
      mood.jumpAttempts += 1;
      hopAndSnap(crab);
    }
  } else if (mood.hover > 0) {
    mood.hover = 0;
  }
}

/**
 * Jumps, lands, and squashes and leans the body as it does.
 *
 * @param crab - Its body is changed.
 * @param route - The way to the goal.
 * @param dt - Length of the step.
 * @param time - Clock of the frame.
 */
function stepJump(
  crab: CrabState,
  route: Route,
  dt: number,
  time: number,
): void {
  const { body, layout, mood, walk } = crab;
  const { groundRow, isPlayground, size, topSpeed } = layout;

  if (mood.jumpDelay > 0) {
    mood.jumpDelay -= dt;
    if (mood.jumpDelay <= 0) {
      body.vy = isPlayground ? 25 : 21;
      const clawRow = groundRow - 8 * size;
      releaseBubble(crab, body.x - 16 * size, clawRow);
      if (isPlayground) releaseBubble(crab, body.x + 16 * size, clawRow);
    }
  }

  // the squash is a spring, pushed down before a move and by a landing
  let crouchTarget = 0;
  if (walk.windUp > 0) crouchTarget = 0.7;
  else if (mood.jumpDelay > 0) crouchTarget = 1;
  body.crouchSpeed +=
    (-(body.crouch - crouchTarget) * CROUCH_STIFFNESS -
      body.crouchSpeed * CROUCH_DAMPING) *
    dt;
  body.crouch += body.crouchSpeed * dt;

  body.y += body.vy * dt;
  body.vy -= GRAVITY * dt;
  if (body.y <= 0) {
    if (body.vy < -3) body.crouchSpeed += 10;
    if (body.vy < -12) {
      kickUpSand(crab, body.x - 15 * size, 3);
      kickUpSand(crab, body.x + 15 * size, 3);
    }
    body.y = 0;
    body.vy = 0;
  }

  let sway = 0;
  if (mood.dance > 0) sway = Math.sin(time * 13) * 1.5;
  else if (mood.isTickled) sway = Math.sin(time * 40) * 0.9;
  const windUpLean = walk.windUp > 0 ? route.direction * 1.6 : 0;
  const speedLean = (body.vx / (topSpeed * size)) * 2.4;
  body.lean +=
    (speedLean - windUpLean + sway - body.lean) * Math.min(1, dt * 14);
}

/////////////////////////////
// Eyes, glasses and claws //
/////////////////////////////

/**
 * Turns the eyes to what is most interesting, and blinks.
 *
 * @param crab - Its eyes are changed.
 * @param route - The way to the goal.
 * @param dt - Length of the step.
 */
function stepEyes(crab: CrabState, route: Route, dt: number): void {
  const { body, eyes, glasses, layout, pointer, random, walk } = crab;
  eyes.glanceDelay -= dt;
  if (eyes.glanceDelay <= 0) {
    eyes.glanceDelay = 1 + random() * 2.5;
    eyes.glanceX = [0, -1, 1, 0][Math.floor(random() * 4)] ?? 0;
    eyes.glanceY = random() < 0.3 ? -0.6 : 0;
  }

  let targetX = walk.isGoing ? route.direction : eyes.glanceX;
  let targetY = walk.isGoing ? 0 : eyes.glanceY;
  if (glasses.isOn && glasses.y > 1) {
    // it watches the glasses come down
    targetX = 0;
    targetY = -1;
  } else if (pointer) {
    const dx = (pointer.x - body.x) / layout.size;
    const dy = (pointer.y * 2 - layout.floor) / layout.size + 24;
    const distance = Math.hypot(dx, dy) || 1;
    const amount = Math.min(1, distance / 8);
    targetX = (dx / distance) * amount;
    targetY = (dy / distance) * amount;
  }
  eyes.lookX = approach(eyes.lookX, targetX, 12, dt);
  eyes.lookY = approach(eyes.lookY, targetY, 12, dt);

  eyes.blinkDelay -= dt;
  if (eyes.blinkDelay < -0.12) eyes.blinkDelay = 1.6 + random() * 3.4;
}

/**
 * Drops the sunglasses, which bounce once on the eye stalks and sit crooked for
 * a moment, or flicks them away.
 *
 * @param crab - Its glasses are changed; landing, they startle it.
 * @param dt - Length of the step.
 */
function stepGlasses(crab: CrabState, dt: number): void {
  const { body, eyes, glasses, mood } = crab;
  if (glasses.isVisible && (glasses.y > 0 || glasses.vy !== 0)) {
    glasses.vy -= (glasses.isOn ? 24 : -30) * dt;
    glasses.y += glasses.vy * dt;
    if (glasses.isOn && glasses.y <= 0) {
      glasses.y = 0;
      if (glasses.vy < -6) {
        glasses.vy *= -0.32;
        glasses.skew = 0.3;
        body.crouchSpeed += 9;
        eyes.pop = 0.5;
        startSnap(crab, 0);
      } else {
        glasses.vy = 0;
      }
    }
    if (!glasses.isOn && glasses.y > eyes.topRow + 4) glasses.isVisible = false;
  }
  glasses.skew -= dt;
  // startled or tickled, it lifts them and the eyes show
  const isPeeking = eyes.pop > 0.15 || mood.isTickled;
  glasses.peek = approach(glasses.peek, isPeeking ? 1 : 0, 18, dt);
}

/**
 * Opens, closes and raises the claws.
 *
 * @param crab - Its claws are changed.
 * @param dt - Length of the step.
 * @param time - Clock of the frame.
 */
function stepClaws(crab: CrabState, dt: number, time: number): void {
  const { claws } = crab;
  let snapAngle = CLAW_REST_ANGLE;
  if (claws.snapTime >= 0) {
    claws.snapTime += dt;
    const phase = (Math.PI * claws.snapTime) / SNAP_PERIOD;
    snapAngle = 0.02 + 0.85 * Math.abs(Math.cos(phase)) ** 1.6;
    if (claws.snapTime > SNAP_SECONDS) claws.snapTime = -1;
  }
  const isSnapping = claws.snapTime >= 0;
  claws.raise = approach(claws.raise, isSnapping ? 1 : 0, 16, dt);

  for (const claw of [0, 1] as const) {
    const side = claw === 0 ? -1 : 1;
    const isThisOne = claws.snapSide === 0 || claws.snapSide === side;
    const idleAngle = CLAW_REST_ANGLE + 0.07 * Math.sin(time * 1.7 + claw * 2);
    claws.openings[claw] = approach(
      claws.openings[claw],
      isSnapping && isThisOne ? snapAngle : idleAngle,
      45,
      dt,
    );
  }
}
