/**
 * Draws the crab.
 *
 * It is not a sprite. The body is a handful of round shapes (shell, six legs,
 * two arms, two claws, two eyes on stalks) that are posed anew every frame. The
 * eyes, glasses and mouth are whole characters on top, so they never break up.
 *
 * Shapes are in crab units around the crab's place on the ground: x to the
 * right, y down, so everything above the ground has a negative y.
 */

import { LEGS_PER_SIDE, legSide, type CrabState } from "./crab-state.ts";
import { Ink } from "./inks.ts";
import {
  clamp,
  isInCapsule,
  quarterCharacter,
  type Capsule,
  type Stage,
} from "./stage.ts";

const OPEN_EYE = [".d@@b.", "@@@@@@", "'Y@@P'"];
const SHUT_EYE = ["", "======", ""];
const LENS = ["d####b", "######", "'Y##P'"];

/** Width of an eye and of a lens, in cells. */
const EYE_WIDTH = 6;

/** Spots on the shell, from its middle. */
const SPOTS = [
  [-7.5, -1.2],
  [-4.2, -3],
  [4.2, -3],
  [7.5, -1.2],
] as const;

type Point = [x: number, y: number];

/** Parts of the crab from back to front. */
const Part = { none: 0, leg: 1, shell: 2, arm: 3, claw: 4 } as const;

/** A claw, placed and turned. */
interface ClawPose {
  x: number;
  y: number;
  /** Which way it points, as a unit vector. */
  directionX: number;
  directionY: number;
  side: number;
  /** Half the angle of its mouth. */
  opening: number;
}

/** The crab's shapes in one frame. */
interface Pose {
  shell: {
    x: number;
    y: number;
    radiusX: number;
    radiusY: number;
    /** Cosine and sine of its tilt. */
    cos: number;
    sin: number;
  };
  legs: Capsule[];
  arms: Capsule[];
  claws: ClawPose[];
  stalks: Capsule[];
  /** Middle of the left and the right eye. */
  eyes: [left: Point, right: Point];
}

/**
 * Draws the crab as it is now.
 *
 * @param crab - The crab. Where its eyes ended up is noted in `eyes.topRow`.
 * @param stage - Where to draw.
 * @param time - Clock of the frame.
 */
export function drawCrab(crab: CrabState, stage: Stage, time: number): void {
  const pose = poseCrab(crab, time);
  drawBody(crab, pose, stage);
  drawFace(crab, pose, stage);

  const { floor, size } = crab.layout;
  const [left, right] = pose.eyes;
  const eyeHeight = floor + ((left[1] + right[1]) / 2) * size;
  crab.eyes.topRow = Math.round(eyeHeight / 2 - 1.5);
  const eyeColumns: [number, number] = [
    Math.round(crab.body.x + left[0] * size) - 3,
    Math.round(crab.body.x + right[0] * size) - 3,
  ];
  drawEyes(crab, eyeColumns, stage);
  if (crab.glasses.isVisible) drawGlasses(crab, eyeColumns, stage);
  if (crab.mood.alarm > 0) drawAlarm(crab, right[0], stage);
}

////////////
// Posing //
////////////

/**
 * Tells whether the eyes are shut, in a blink or a giggle.
 *
 * @param crab - The crab.
 * @returns True if they are.
 */
function areEyesShut(crab: CrabState): boolean {
  return crab.eyes.blinkDelay < 0 || crab.mood.isTickled;
}

/**
 * Turns a point on the shell into one in crab units.
 *
 * @param shell - The shell, which tilts as the crab runs.
 * @param x - From the shell's middle.
 * @param y - From the shell's middle.
 * @returns The point.
 */
function onShell(shell: Pose["shell"], x: number, y: number): Point {
  return [
    shell.x + x * shell.cos - y * shell.sin,
    shell.y + x * shell.sin + y * shell.cos,
  ];
}

/**
 * Places all the shapes.
 *
 * @param crab - The crab.
 * @param time - Clock of the frame, for its breath.
 * @returns The pose.
 */
function poseCrab(crab: CrabState, time: number): Pose {
  const { body, eyes, layout } = crab;
  const breath = Math.sin(time * 2.1) * 0.22;
  const tilt = clamp(body.vx / (layout.topSpeed * layout.size), -1, 1) * 0.1;
  const shell = {
    x: body.lean,
    y: -(8 - 1.7 * body.crouch + breath) - body.y,
    radiusX: 12 * (1 + 0.1 * body.crouch),
    radiusY: 5.8 * (1 - 0.17 * body.crouch),
    cos: Math.cos(tilt),
    sin: Math.sin(tilt),
  };

  const placeEye = (side: number): Point =>
    onShell(
      shell,
      side * 4 + eyes.lookX * 0.4,
      -shell.radiusY - 3.6 + eyes.lookY * 0.5 - eyes.pop * 2.4,
    );
  const placeStalk = (side: number, eye: Point): Capsule => {
    const root = onShell(shell, side * 3.8, -shell.radiusY + 0.8);
    return [...root, ...eye, 0.7, 0.7];
  };
  const leftEye = placeEye(-1);
  const rightEye = placeEye(1);

  const pose: Pose = {
    shell,
    legs: [],
    arms: [],
    claws: [],
    stalks: [placeStalk(-1, leftEye), placeStalk(1, rightEye)],
    eyes: [leftEye, rightEye],
  };
  poseLegs(crab, pose);
  poseClaw(crab, pose, 0, tilt);
  poseClaw(crab, pose, 1, tilt);
  return pose;
}

/**
 * Places the legs between the shell and the feet.
 *
 * @param crab - The crab.
 * @param pose - Gets two capsules per leg.
 */
function poseLegs(crab: CrabState, pose: Pose): void {
  const { body, feet, layout } = crab;
  for (const [leg, foot] of feet.entries()) {
    const side = legSide(leg);
    const pair = leg % LEGS_PER_SIDE;
    const [hipX, hipY] = onShell(
      pose.shell,
      side * (6 + 2.2 * pair),
      pose.shell.radiusY * (0.55 - 0.2 * pair),
    );
    const isStepping = foot.progress >= 0;
    const lift = isStepping
      ? Math.sin(Math.PI * Math.min(1, foot.progress)) * 2.4
      : 0;
    const footX = (foot.x - body.x) / layout.size;
    const footY = -lift - Math.max(0, body.y - 0.4) * 0.8;
    // the knee stands above the hip, further out and higher for the outer legs,
    // so the legs fan like a crab's
    const kneeX = hipX + (footX - hipX) * 0.5 + side * 1.2;
    const kneeY = Math.min(hipY, footY) - 1.6 - 1.5 * pair + lift * 0.3;
    pose.legs.push(
      [hipX, hipY, kneeX, kneeY, 0.95, 0.85],
      [kneeX, kneeY, footX, footY, 0.85, 0.4],
    );
  }
}

/**
 * Places an arm and its claw, turned a little towards the pointer.
 *
 * @param crab - The crab.
 * @param pose - Gets the claw and two capsules for the arm.
 * @param index - 0 for the left claw, 1 for the right one.
 * @param tilt - Tilt of the shell.
 */
function poseClaw(
  crab: CrabState,
  pose: Pose,
  index: 0 | 1,
  tilt: number,
): void {
  const { body, claws, layout, pointer } = crab;
  const { shell } = pose;
  const side = index === 0 ? -1 : 1;
  const isRaised = claws.snapSide === 0 || claws.snapSide === side;
  const raise = isRaised ? claws.raise : 0;
  const [shoulderX, shoulderY] = onShell(shell, side * 10, -1);
  const [elbowX, elbowY] = onShell(shell, side * (15.5 + raise), -2.4 - raise);
  const [wristX, wristY] = onShell(
    shell,
    side * (16.4 + raise),
    -6 - 2.6 * raise,
  );
  pose.arms.push(
    [shoulderX, shoulderY, elbowX, elbowY, 1.3, 1.15],
    [elbowX, elbowY, wristX, wristY, 1.15, 1.3],
  );

  // up and a little inwards
  let angle = -Math.PI / 2 - side * (0.32 - 0.25 * raise) + tilt;
  if (pointer) {
    const toPointer = Math.atan2(
      (pointer.y * 2 - layout.floor) / layout.size - wristY,
      (pointer.x - body.x) / layout.size - wristX,
    );
    const turn = Math.atan2(Math.sin(toPointer - angle), 1);
    angle += clamp(turn, -0.6, 0.6) * 0.5;
  }
  pose.claws.push({
    x: wristX,
    y: wristY,
    directionX: Math.cos(angle),
    directionY: Math.sin(angle),
    side,
    opening: claws.openings[index],
  });
}

//////////
// Body //
//////////

/**
 * Tells whether a point is on a claw: a round shape with a wide wedge cut from
 * the tip back, a little to the inner side, so the thumb is the thin one.
 *
 * @param x - The point.
 * @param y - The point.
 * @param claw - The claw.
 * @returns True if it is on it.
 */
function isOnClaw(x: number, y: number, claw: ClawPose): boolean {
  const dx = x - claw.x;
  const dy = y - claw.y;
  const along = dx * claw.directionX + dy * claw.directionY;
  const across = (-dx * claw.directionY + dy * claw.directionX) * claw.side;
  const isInOutline = ((along - 4.4) / 5.4) ** 2 + (across / 4.9) ** 2 < 1;
  if (!isInOutline) return false;
  const isBehindMouth = along < 2.6;
  return (
    isBehindMouth || Math.abs(Math.atan2(across, along - 2.6)) > claw.opening
  );
}

/**
 * Tells whether a point is on the shell, an ellipse with slightly square ends.
 *
 * @param x - The point.
 * @param y - The point.
 * @param shell - The shell.
 * @returns True if it is on it.
 */
function isOnShell(x: number, y: number, shell: Pose["shell"]): boolean {
  const dx = x - shell.x;
  const dy = y - shell.y;
  const along = dx * shell.cos + dy * shell.sin;
  const across = -dx * shell.sin + dy * shell.cos;
  return (
    Math.abs(along / shell.radiusX) ** 2.2 +
      Math.abs(across / shell.radiusY) ** 2.2 <
    1
  );
}

/**
 * Finds the front most part of the crab at a point.
 *
 * @param x - The point.
 * @param y - The point.
 * @param pose - The crab's shapes.
 * @returns A value of `Part`.
 */
function partAt(x: number, y: number, pose: Pose): number {
  const isIn = (capsule: Capsule): boolean => isInCapsule(x, y, capsule);
  if (pose.claws.some((claw) => isOnClaw(x, y, claw))) return Part.claw;
  if (pose.arms.some(isIn)) return Part.arm;
  if (isOnShell(x, y, pose.shell)) return Part.shell;
  if (pose.stalks.some(isIn)) return Part.arm;
  if (pose.legs.some(isIn)) return Part.leg;
  return Part.none;
}

/**
 * Fills the body in one flat colour, with the legs behind it in the dim one.
 *
 * @param crab - The crab.
 * @param pose - Its shapes.
 * @param stage - Where to draw.
 */
function drawBody(crab: CrabState, pose: Pose, stage: Stage): void {
  const { columns, floor, reach, rows, size } = crab.layout;
  const { x } = crab.body;
  const left = Math.max(0, Math.floor(x - reach - 2));
  const right = Math.min(columns - 1, Math.ceil(x + reach + 2));
  const top = Math.max(0, Math.floor((floor - 34 * size) / 2));

  for (let row = top; row < rows; row++) {
    for (let column = left; column <= right; column++) {
      let front: number = Part.none;
      const character = quarterCharacter(column, row, (cellX, cellY) => {
        const part = partAt((cellX - x) / size, (cellY - floor) / size, pose);
        front = Math.max(front, part);
        return part !== Part.none;
      });
      if (character) {
        const ink = front === Part.leg ? Ink.dim : Ink.body;
        stage.set(column, row, character, ink);
      }
    }
  }
}

/////////////
// Details //
/////////////

/**
 * Writes a word into the row, skipping its spaces.
 *
 * @param stage - Where to draw.
 * @param column - Column of the first character.
 * @param row - The row.
 * @param text - The characters.
 * @param ink - Colour index.
 */
function drawText(
  stage: Stage,
  column: number,
  row: number,
  text: string,
  ink: number,
): void {
  for (const [i, character] of [...text].entries()) {
    if (character !== " ") stage.set(column + i, row, character, ink);
  }
}

/**
 * Draws the spots on the shell and the mouth.
 *
 * @param crab - The crab.
 * @param pose - Its shapes.
 * @param stage - Where to draw.
 */
function drawFace(crab: CrabState, pose: Pose, stage: Stage): void {
  const { body, claws, eyes, layout } = crab;
  const toCell = ([x, y]: Point): Point => [
    Math.floor(body.x + x * layout.size),
    Math.floor((layout.floor + y * layout.size) / 2),
  ];
  for (const [x, y] of SPOTS) {
    const [column, row] = toCell(onShell(pose.shell, x, y));
    stage.set(column, row, "o", Ink.dim);
  }
  const isGasping = claws.snapTime >= 0 || eyes.pop > 0.2;
  const mouth = onShell(pose.shell, 0, pose.shell.radiusY * 0.5);
  const [column, row] = toCell(mouth);
  drawText(stage, column - 1, row, isGasping ? " o " : "\\_/", Ink.dim);
}

/**
 * Draws both eyes. The pupil is the gap in the middle row.
 *
 * @param crab - The crab.
 * @param columns - Left edge of each eye.
 * @param stage - Where to draw.
 */
function drawEyes(
  crab: CrabState,
  columns: readonly number[],
  stage: Stage,
): void {
  const { lookX, topRow } = crab.eyes;
  const isShut = areEyesShut(crab);
  const pupil = 2 + Math.round(lookX);
  for (const column of columns) {
    for (const [line, text] of (isShut ? SHUT_EYE : OPEN_EYE).entries()) {
      drawText(stage, column, topRow + line, text, Ink.eyes);
    }
    if (!isShut) {
      stage.set(column + pupil, topRow + 1, " ", Ink.eyes);
      stage.set(column + pupil + 1, topRow + 1, " ", Ink.eyes);
    }
  }
}

/**
 * Draws the sunglasses, with a glint that looks where the eyes do.
 *
 * @param crab - The crab.
 * @param columns - Left edge of each eye.
 * @param stage - Where to draw.
 */
function drawGlasses(
  crab: CrabState,
  columns: readonly [left: number, right: number],
  stage: Stage,
): void {
  const { eyes, glasses } = crab;
  const [left, right] = columns;
  const row = eyes.topRow - Math.round(glasses.y + glasses.peek * 2);
  // crooked, the right lens sits a row higher
  const rightRow = glasses.skew > 0 ? row - 1 : row;
  const lenses = [
    { column: left, top: row },
    { column: right, top: rightRow },
  ];
  for (const { column, top } of lenses) {
    for (const [line, text] of LENS.entries()) {
      drawText(stage, column, top + line, text, Ink.glasses);
    }
  }
  if (!areEyesShut(crab)) {
    const glint = 3 + Math.round(eyes.lookX * 1.4);
    for (const { column, top } of lenses) {
      stage.set(column + glint, top, " ");
      stage.set(column + glint - 1, top + 1, " ");
    }
  }
  for (let column = left + EYE_WIDTH; column < right; column++) {
    stage.set(column, row, "=", Ink.glasses);
  }
  stage.set(left - 1, row, "-", Ink.glasses);
  stage.set(right + EYE_WIDTH, rightRow, "-", Ink.glasses);
}

/**
 * Draws the exclamation mark over a startled crab.
 *
 * @param crab - The crab.
 * @param rightEyeX - The right eye, in crab units.
 * @param stage - Where to draw.
 */
function drawAlarm(crab: CrabState, rightEyeX: number, stage: Stage): void {
  const { body, eyes, glasses, layout } = crab;
  // beside the glasses if it wears them, since they are lifted into its place
  const x = glasses.isVisible ? body.x + rightEyeX * layout.size + 5 : body.x;
  const column = Math.round(x);
  stage.set(column, eyes.topRow - 3, "|", Ink.eyes);
  stage.set(column, eyes.topRow - 2, "!", Ink.eyes);
}
