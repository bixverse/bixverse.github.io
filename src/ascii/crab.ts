/*
 * The crab: one original drawing, made with the ascii.rest kit (MIT, github.com/bas3line/ascii). It is not a sprite. The
 * body is a handful of round shapes (shell, six legs, two arms, two claws, two eyes on stalks) posed every frame and
 * sampled four times a cell, so an edge takes the character that fills the same quarters and the crab can move by less
 * than a cell. Colour index 0 is the dim rust, 1 the rust orange, 2 the eyes, 3 the sunglasses it wears on the light page, 4 the
 * sea bed behind it. With `sand` it is the playground at the foot of a page: fish, a snail, weed, coral, bubbles and sand,
 * sampled the same way, that answer the pointer and the crab. Without it, the hero, the same sea is only hinted at: a few
 * low tufts of weed, a starfish, one or two small fish and the odd bubble, all in the faint ink.
 *
 * Units: one unit is a cell's width, so a row is two units tall. Local coordinates (u, v) have the ground at v = 0 and
 * up as negative v, and are multiplied by `size` on the way to the stage.
 */
import { hash, piece, type KitPiece } from "ascii.rest/kit";

const DIM = 0,
  MID = 1,
  HOT = 2,
  INK = 3,
  BED = 4;
const palette = ["#8f2a14", "#ff7a45", "#ffe9d2", "#1c1210", "#57281c"]; // only svg() and a terminal would read these
const QUARTERS = [
  " ",
  "'",
  "`",
  '"',
  ",",
  "[",
  "/",
  "P",
  ".",
  "\\",
  "]",
  "Y",
  "_",
  "b",
  "d",
  "#",
];
const LEGS = 3,
  WIDE = 24; // legs a side; half the crab's width in units, claws and feet included
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

type Cap = [
  ax: number,
  ay: number,
  bx: number,
  by: number,
  ra: number,
  rb: number,
];
const cap = (u: number, v: number, c: Cap) => {
  const dx = c[2] - c[0],
    dy = c[3] - c[1],
    k = clamp(
      ((u - c[0]) * dx + (v - c[1]) * dy) / (dx * dx + dy * dy || 1),
      0,
      1,
    );
  const ex = u - c[0] - dx * k,
    ey = v - c[1] - dy * k,
    r = c[4] + (c[5] - c[4]) * k;
  return ex * ex + ey * ey < r * r;
};

export interface Crab {
  piece: KitPiece;
  /** The pointer, in stage cells; the crab looks at it and, unless it is the quiet one, walks under it. */
  point(col: number, row: number, follow?: boolean): void;
  leave(): void;
  /** Whether a stage cell is on the crab. */
  over(col: number, row: number): boolean;
  /** A small crouch, a hop and two snaps of both claws. */
  snap(): void;
  /** A click or a tap: on the crab it startles, three quick ones make it dance, on the playground it pounces there. */
  tap(col: number, row: number): void;
  /** Sunglasses for the light page: they drop from above and settle, or are simply on when `instant`. */
  shades(on: boolean, instant?: boolean): void;
}

export function crab(
  cols: number,
  rows: number,
  size: number,
  { seed = 1, sand = 0 } = {},
): Crab {
  const ground = rows - 1 - sand,
    floor = ground * 2 + 1.7,
    reach = WIDE * size,
    play = sand > 0;
  const top = play ? clamp(cols / 2.6 / size, 40, 84) : 34,
    push = play ? 260 : 150; // the playground's crab scuttles, and faster across a wide one
  let n = seed * 977;
  const rand = () => hash(++n, seed);
  const homeOf = (i: number) => (i < LEGS ? -1 : 1) * (11 + 4.6 * (i % LEGS));
  const hipOf = (i: number) => (i < LEGS ? -1 : 1) * (6 + 2.2 * (i % LEGS));

  // everything that moves
  let x = cols / 2,
    vx = 0,
    goal = x,
    going = false,
    wind = 0,
    rest = 1.4;
  let y = 0,
    vy = 0,
    crouch = 0,
    cv = 0,
    lean = 0,
    prep = 0;
  let ptr: { x: number; y: number; follow: boolean } | null = null;
  let lookX = 0,
    lookY = 0,
    glanceX = 0,
    glanceY = 0,
    glance = 0,
    blink = 2;
  let snapT = -1,
    snapSide = 0,
    raise = 0,
    last = 0;
  let peek = 0,
    pop = 0,
    bang = 0,
    dance = 0,
    hover = 0,
    tries = 0,
    swipe = 0,
    calm = 0,
    pounce = false,
    tickle = false,
    brow = rows;
  const taps: number[] = [];
  const gl = { on: false, show: false, y: 0, vy: 0, skew: 0 }; // the sunglasses, in rows above the eyes
  type Bit = { x: number; y: number; vx: number; vy: number; life: number };
  const dust: Bit[] = [],
    bubbles: Bit[] = [];
  const puff = (at: number, many: number, up = 9) => {
    for (let k = 0; k < many && dust.length < 40; k++)
      dust.push({
        x: at,
        y: 0,
        vx: (rand() * 2 - 1) * 9,
        vy: up * (0.4 + rand()),
        life: 0.35 + rand() * 0.4,
      });
  };
  const bubble = (at: number, from = ground - 1) => {
    if (bubbles.length < 18)
      bubbles.push({
        x: at,
        y: from,
        vx: rand() * 6,
        vy: 2.2 + rand() * 2.4,
        life: 1,
      });
  };
  // the scenery's places are fixed; only the weed has a state, how far it is bent and pressed down
  const fish = Array.from(
    { length: (cols > 150 ? 3 : 2) - (play ? 0 : 1) },
    (_, i) => ({
      x: i % 2 ? cols - 14 : 14 + i * 30,
      y: 4 + i * 2,
      k: !play ? 1.15 - 0.15 * i : i ? 1 : 1.45,
      v: (i % 2 ? -1 : 1) * (4 + rand() * 3),
      dart: 0,
    }),
  );
  const beds: {
    x: number;
    kind: string;
    k: number;
    bend: number;
    flat: number;
  }[] = [];
  if (play)
    for (
      let c = 7, k = 0;
      c < cols - 6;
      c += 13 + Math.floor(hash(k, 6) * 12), k++
    )
      beds.push({
        x: c,
        kind: ["weed", "coral", "weed", "rock", "weed", "star"][k % 6],
        k,
        bend: 0,
        flat: 0,
      });
  else
    for (
      let c = 9 + Math.floor(hash(seed, 9) * 6), k = 0;
      c < cols - 6;
      c += 34 + Math.floor(hash(k, 9) * 30), k++
    )
      beds.push({
        x: c,
        kind: k % 4 === 1 ? "star" : "weed",
        k,
        bend: 0,
        flat: 0,
      });
  const snail = { x: cols * 0.2, dir: 1, hide: 0 };
  const REST = 0.52,
    open = [REST, REST]; // half the angle of a claw's mouth
  const feet = Array.from({ length: LEGS * 2 }, (_, i) => ({
    x: x + homeOf(i) * size,
    from: 0,
    to: 0,
    p: -1,
  }));

  function step(dt: number, t: number) {
    const span = Math.max(0, cols / 2 - reach);
    // where to
    if (ptr?.follow) goal = ptr.x;
    else if (dance <= 0 && (rest -= dt) <= 0) {
      rest = 2.2 + rand() * 2.6;
      const r = rand();
      if (r < 0.3 && snapT < 0) {
        snapT = 0;
        snapSide = rand() < 0.5 ? -1 : 1;
      } // left alone: one claw, two snaps
      else if (r < 0.42)
        dance = 1; // or a little jig
      else goal = cols / 2 + (rand() * 2 - 1) * span;
    }
    goal = clamp(goal, cols / 2 - span, cols / 2 + span);
    const gap = goal - x,
      dir = Math.sign(gap);
    // anticipation: a short crouch away from the way it is about to go
    if (!going && Math.abs(gap) > 3.5 * size) {
      going = true;
      wind = 0.13;
    }
    if (going && Math.abs(gap) < 1.2 * size && Math.abs(vx) < 5 * size) {
      going = false;
      cv += 4;
      puff(x + dir * 15 * size, 2, 5);
    }
    if (pounce && !going && Math.abs(gap) < 3.5 * size) {
      pounce = false;
      snap();
    } // it got there: pinch
    // a jig: small hops, the claws snapping in turn
    if (dance > 0 && ((dance -= dt), y === 0 && prep <= 0)) {
      vy = 10;
      snapSide = snapSide > 0 ? -1 : 1;
      snapT = 0;
    }
    // the pointer: a fast pass over the crab startles it, a rub tickles it, and one held out of reach is jumped at three times
    swipe *= Math.exp(-6 * dt);
    calm -= dt;
    bang -= dt;
    pop = Math.max(0, pop - dt * 1.6);
    const overX = ptr ? Math.abs(ptr.x - x) : 1e9,
      up = ptr ? (floor - ptr.y * 2) / size : 0;
    tickle =
      overX < 11 * size &&
      up > 1 &&
      up < 15 &&
      !going &&
      y === 0 &&
      swipe > 0.4;
    if (overX < reach && up > 0 && up < 28 && swipe > 22 && calm <= 0) {
      calm = 1.4;
      bang = 0.7;
      pop = 1;
      cv += 6;
      if (y === 0) vy = 15;
    }
    if (overX < 7 * size && up > 21 && !going && y === 0) {
      if ((hover += dt) > 0.5 && tries < 3 && prep <= 0 && snapT < 0) {
        hover = -0.6;
        tries++;
        snap();
      }
    } else if (hover > 0) hover = 0;
    if (wind > 0) wind -= dt;
    const most = Math.min(
      top * size,
      Math.sqrt(1.6 * push * size * Math.abs(gap)),
    ); // no faster than it can brake
    const want = going && wind <= 0 ? clamp(gap * 6, -most, most) : 0;
    vx += clamp(want - vx, -push * size * dt, push * size * dt);
    x = clamp(
      x + vx * dt,
      Math.min(x, cols / 2 - span),
      Math.max(x, cols / 2 + span),
    );
    // squash: a spring, pushed down by anticipation and by landing
    if (prep > 0 && (prep -= dt) <= 0) {
      vy = play ? 25 : 21;
      bubble(x - 16 * size, ground - 8 * size);
      if (play) bubble(x + 16 * size, ground - 8 * size);
    } // one bubble in the hero, two at the foot
    cv +=
      (-(crouch - (wind > 0 ? 0.7 : prep > 0 ? 1 : 0)) * 300 - cv * 17) * dt;
    crouch += cv * dt;
    y += vy * dt;
    vy -= 75 * dt;
    if (y <= 0) {
      if (vy < -3) cv += 10;
      if (vy < -12) {
        puff(x - 15 * size, 3);
        puff(x + 15 * size, 3);
      }
      y = 0;
      vy = 0;
    }
    lean +=
      ((vx / (top * size)) * 2.4 -
        (wind > 0 ? dir * 1.6 : 0) +
        (dance > 0
          ? Math.sin(t * 13) * 1.5
          : tickle
            ? Math.sin(t * 40) * 0.9
            : 0) -
        lean) *
      Math.min(1, dt * 14);
    // legs: a foot stays where it is planted until the body has left it behind, then steps past its place
    feet.forEach((f, i) => {
      const home = x + homeOf(i) * size;
      if (y > 0.4) {
        f.x = home;
        f.p = -1;
        return;
      }
      if (f.p >= 0) {
        f.p += (dt / 0.1) * Math.max(1, Math.abs(vx) / (34 * size)); // quicker steps at a scuttle
        f.x = f.from + (f.to - f.from) * Math.min(1, f.p);
        if (f.p >= 1) {
          f.p = -1;
          if (Math.abs(vx) > 12 * size && rand() < 0.4) puff(f.x, 1, 5);
        }
        return;
      }
      const off = home - f.x,
        far = Math.abs(off);
      const pair = feet[i < LEGS ? i + LEGS : i - LEGS],
        next = feet[i % LEGS ? i - 1 : i + 1];
      const free = pair.p < 0 || far > 6 * size;
      if (
        (far > 3 * size && next.p < 0 && free) ||
        far > 5.5 * size ||
        (!going && far > 0.6 * size && next.p < 0 && rand() < dt * 9)
      ) {
        f.from = f.x;
        f.to = home + clamp(vx * 0.11, -3 * size, 3 * size);
        f.p = 0;
      }
    });
    // eyes
    if ((glance -= dt) <= 0) {
      glance = 1 + rand() * 2.5;
      glanceX = [0, -1, 1, 0][Math.floor(rand() * 4)];
      glanceY = rand() < 0.3 ? -0.6 : 0;
    }
    let tx = going ? dir : glanceX,
      ty = going ? 0 : glanceY;
    if (gl.on && gl.y > 1) {
      tx = 0;
      ty = -1;
    } // it watches the glasses come down
    else if (ptr) {
      const dx = (ptr.x - x) / size,
        dy = (ptr.y * 2 - floor) / size + 24,
        d = Math.hypot(dx, dy) || 1,
        k = Math.min(1, d / 8);
      tx = (dx / d) * k;
      ty = (dy / d) * k;
    }
    lookX += (tx - lookX) * Math.min(1, dt * 12);
    lookY += (ty - lookY) * Math.min(1, dt * 12);
    if ((blink -= dt) < -0.12) blink = 1.6 + rand() * 3.4;
    // sunglasses: they fall, bounce once on the eye stalks and sit crooked for a moment; taken off, they are flicked away
    if (gl.show && (gl.y > 0 || gl.vy)) {
      gl.vy -= (gl.on ? 24 : -30) * dt;
      gl.y += gl.vy * dt;
      if (gl.on && gl.y <= 0) {
        gl.y = 0;
        if (gl.vy < -6) {
          gl.vy *= -0.32;
          gl.skew = 0.3;
          cv += 9;
          pop = 0.5;
          if (snapT < 0) {
            snapT = 0;
            snapSide = 0;
          }
        } else gl.vy = 0;
      }
      if (!gl.on && gl.y > brow + 4) gl.show = false;
    }
    gl.skew -= dt;
    peek += ((pop > 0.15 || tickle ? 1 : 0) - peek) * Math.min(1, dt * 18); // startled or tickled, it lifts them and the eyes show
    // claws
    let wide = REST;
    if (snapT >= 0) {
      snapT += dt;
      wide = 0.02 + 0.85 * Math.abs(Math.cos((Math.PI * snapT) / 0.19)) ** 1.6;
      if (snapT > 0.57) snapT = -1;
    }
    raise += ((snapT >= 0 ? 1 : 0) - raise) * Math.min(1, dt * 16);
    for (const s of [0, 1]) {
      const mine = snapT >= 0 && (!snapSide || snapSide === s * 2 - 1);
      open[s] +=
        ((mine ? wide : REST + 0.07 * Math.sin(t * 1.7 + s * 2)) - open[s]) *
        Math.min(1, dt * 45);
    }
  }

  type Stage = { set(x: number, y: number, ch: string, color?: number): void };
  function draw(t: number, s: Stage) {
    const breath = Math.sin(t * 2.1) * 0.22;
    const cx = lean,
      cy = -(8 - 1.7 * crouch + breath) - y;
    const rx = 12 * (1 + 0.1 * crouch),
      ry = 5.8 * (1 - 0.17 * crouch);
    const tilt = clamp(vx / (top * size), -1, 1) * 0.1,
      co = Math.cos(tilt),
      si = Math.sin(tilt);
    // a point on the body, which leans as the crab runs
    const on = (u: number, v: number): [number, number] => [
      cx + u * co - v * si,
      cy + u * si + v * co,
    ];
    const caps: Cap[] = [],
      arms: Cap[] = [];
    // legs
    feet.forEach((f, i) => {
      const side = i < LEGS ? -1 : 1,
        j = i % LEGS;
      const [hx, hy] = on(hipOf(i), ry * (0.55 - 0.2 * j));
      const lift = f.p >= 0 ? Math.sin(Math.PI * Math.min(1, f.p)) * 2.4 : 0;
      const fx = (f.x - x) / size,
        fy = -lift - Math.max(0, y - 0.4) * 0.8;
      // the knee stands above the hip, further out and higher for the outer legs, so the legs fan like a crab's
      const kx = hx + (fx - hx) * 0.5 + side * 1.2,
        ky = Math.min(hy, fy) - 1.6 - 1.5 * j + lift * 0.3;
      caps.push([hx, hy, kx, ky, 0.95, 0.85], [kx, ky, fx, fy, 0.85, 0.4]);
    });
    // arms and claws
    const claws = [-1, 1].map((side, k) => {
      const up = raise * (!snapSide || snapSide === side ? 1 : 0);
      const [sx, sy] = on(side * 10, -1),
        [ex, ey] = on(side * (15.5 + up), -2.4 - up),
        [wx, wy] = on(side * (16.4 + up), -6 - 2.6 * up);
      arms.push([sx, sy, ex, ey, 1.3, 1.15], [ex, ey, wx, wy, 1.15, 1.3]);
      let a = -Math.PI / 2 - side * (0.32 - 0.25 * up) + tilt; // which way the claw points: up and a little inwards
      if (ptr)
        a +=
          clamp(
            Math.atan2(
              Math.sin(
                Math.atan2(
                  (ptr.y * 2 - floor) / size - wy,
                  (ptr.x - x) / size - wx,
                ) - a,
              ),
              1,
            ),
            -0.6,
            0.6,
          ) * 0.5;
      return {
        x: wx,
        y: wy,
        ax: Math.cos(a),
        ay: Math.sin(a),
        side,
        open: open[k],
      };
    });
    const eyes = [-1, 1].map((side) =>
      on(side * 4 + lookX * 0.4, -ry - 3.6 + lookY * 0.5 - pop * 2.4),
    );
    const stalks: Cap[] = eyes.map(
      ([ex, ey], k) =>
        [...on(k ? 3.8 : -3.8, -ry + 0.8), ex, ey, 0.7, 0.7] as Cap,
    );
    const shut = blink < 0 || tickle;

    // the front most part a point is inside, 0 for none
    const LEG = 1,
      SHELL = 2,
      ARM = 3,
      CLAW = 4;
    const part = (u: number, v: number) => {
      for (const c of claws) {
        const du = u - c.x,
          dv = v - c.y,
          along = du * c.ax + dv * c.ay,
          across = (-du * c.ay + dv * c.ax) * c.side;
        // a round claw with a wide wedge cut from the tip back, a little to the inner side so the thumb is the thin one
        if (
          ((along - 4.4) / 5.4) ** 2 + (across / 4.9) ** 2 < 1 &&
          (along < 2.6 || Math.abs(Math.atan2(across, along - 2.6)) > c.open)
        )
          return CLAW;
      }
      for (const c of arms) if (cap(u, v, c)) return ARM;
      const du = (u - cx) * co + (v - cy) * si,
        dv = -(u - cx) * si + (v - cy) * co;
      if (Math.abs(du / rx) ** 2.2 + Math.abs(dv / ry) ** 2.2 < 1) return SHELL;
      for (const c of stalks) if (cap(u, v, c)) return ARM;
      for (const c of caps) if (cap(u, v, c)) return LEG;
      return 0;
    };

    const c0 = Math.max(0, Math.floor(x - reach - 2)),
      c1 = Math.min(cols - 1, Math.ceil(x + reach + 2));
    const r0 = Math.max(0, Math.floor((floor - 34 * size) / 2));
    for (let r = r0; r < rows; r++)
      for (let c = c0; c <= c1; c++) {
        let mask = 0,
          front = 0;
        for (let q = 0; q < 4; q++) {
          const p = part(
            (c + 0.25 + 0.5 * (q & 1) - x) / size,
            ((r + 0.25 + 0.5 * (q >> 1)) * 2 - floor) / size,
          );
          if (p) mask |= 1 << q;
          if (p > front) front = p;
        }
        // one flat fill; the legs stand behind in the dim rust
        if (mask) s.set(c, r, QUARTERS[mask], front === LEG ? DIM : MID);
      }
    // the eyes are whole characters, so they stay round and never break up; the pupil is the gap in the middle row
    // details: four spots on the shell and a small mouth, which move with the body
    const spot = (u: number, v: number, ch: string) => {
      const [pu, pv] = on(u, v);
      s.set(
        Math.floor(x + pu * size),
        Math.floor((floor + pv * size) / 2),
        ch,
        DIM,
      );
    };
    for (const [u, v] of [
      [-7.5, -1.2],
      [-4.2, -3],
      [4.2, -3],
      [7.5, -1.2],
    ])
      spot(u, v, "o");
    const gasp = snapT >= 0 || pop > 0.2;
    const [mu, mv] = on(0, ry * 0.5),
      mc = Math.floor(x + mu * size),
      mr = Math.floor((floor + mv * size) / 2); // one centre, so the mouth never breaks up
    [...(gasp ? " o " : "\\_/")].forEach(
      (ch, i) => ch !== " " && s.set(mc - 1 + i, mr, ch, DIM),
    );
    brow = Math.round(
      (floor + ((eyes[0][1] + eyes[1][1]) / 2) * size) / 2 - 1.5,
    );
    for (const [ex] of eyes) {
      const c = Math.round(x + ex * size) - 3,
        gap = 2 + Math.round(lookX);
      (shut ? ["", "======", ""] : [".d@@b.", "@@@@@@", "'Y@@P'"]).forEach(
        (row, k) =>
          [...row].forEach((ch, i) =>
            s.set(
              c + i,
              brow + k,
              k === 1 && !shut && (i === gap || i === gap + 1) ? " " : ch,
              HOT,
            ),
          ),
      );
    }
    if (gl.show) {
      const row = brow - Math.round(gl.y + peek * 2),
        cs = eyes.map(([ex]) => Math.round(x + ex * size) - 3);
      cs.forEach((c, k) =>
        ["d####b", "######", "'Y##P'"].forEach((text, j) =>
          [...text].forEach((ch, i) =>
            s.set(c + i, row + j - (k && gl.skew > 0 ? 1 : 0), ch, INK),
          ),
        ),
      );
      if (!shut)
        cs.forEach((c, k) =>
          [0, 1].forEach((j) =>
            s.set(
              c + 3 - j + Math.round(lookX * 1.4),
              row + j - (k && gl.skew > 0 ? 1 : 0),
              " ",
            ),
          ),
        ); // a glint that looks where the eyes do
      for (let c = cs[0] + 6; c < cs[1]; c++) s.set(c, row, "=", INK);
      s.set(cs[0] - 1, row, "-", INK);
      s.set(cs[1] + 6, row - (gl.skew > 0 ? 1 : 0), "-", INK);
    }
    // beside the glasses when it wears them, since they are lifted into its place
    if (bang > 0)
      for (const k of [0, 1])
        s.set(
          Math.round(gl.show ? x + eyes[1][0] * size + 5 : x),
          brow - 3 + k,
          "|!"[k],
          HOT,
        );
  }

  // fill a shape, given in cells across and units (half rows) down, with the same quarter cell characters as the crab
  const fill = (
    s: Stage,
    c0: number,
    c1: number,
    r0: number,
    r1: number,
    inside: (px: number, py: number) => boolean,
    ink: number,
  ) => {
    for (let r = Math.floor(r0); r <= r1; r++)
      for (let c = Math.floor(c0); c <= c1; c++) {
        let mask = 0;
        for (let q = 0; q < 4; q++)
          if (inside(c + 0.25 + 0.5 * (q & 1), (r + 0.25 + 0.5 * (q >> 1)) * 2))
            mask |= 1 << q;
        if (mask) s.set(c, r, QUARTERS[mask], ink);
      }
  };

  // the scenery, edge to edge: all of it at the foot, a hint of it in the hero
  function seabed(t: number, dt: number, s: Stage) {
    const low = play ? 1 : Math.min(0.6, ground / 40); // the hero's weed is low, and lower still on a shallow band
    for (let r = ground + 1; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const h = hash(c, r);
        if (h < 0.12) s.set(c, r, h < 0.012 ? "o" : h < 0.07 ? "." : "'", BED);
      }
    const base = ground * 2 + 1.6;
    for (const b of beds) {
      const off = b.x - x,
        near = Math.abs(off) < reach + 2;
      if (b.kind === "rock")
        fill(
          s,
          b.x - 6,
          b.x + 6,
          ground - 2,
          ground,
          (u, v) =>
            ((u - b.x) / 5.5) ** 2 + ((v - base) / 4) ** 2 < 1 ||
            ((u - b.x - 4) / 3) ** 2 + ((v - base) / 2.4) ** 2 < 1,
          BED,
        );
      else if (b.kind === "star")
        fill(
          s,
          b.x - 5,
          b.x + 5,
          ground - 3,
          ground,
          (u, v) => {
            const du = u - b.x,
              dv = v - base + 3.4;
            return (
              Math.hypot(du, dv) < 2.9 + 1.7 * Math.cos(5 * Math.atan2(du, -dv))
            );
          },
          DIM,
        );
      else if (b.kind === "coral") {
        const h = 7 + 3 * hash(b.k, 8);
        const twigs: Cap[] = [
          [0, 0, 0, -h, 1, 0.7],
          [0, -h * 0.3, -4, -h * 0.6, 0.8, 0.7],
          [-4, -h * 0.6, -4.2, -h * 0.95, 0.7, 0.6],
          [0, -h * 0.5, 3.6, -h * 0.75, 0.8, 0.7],
          [3.6, -h * 0.75, 4, -h * 1.15, 0.7, 0.6],
        ];
        fill(
          s,
          b.x - 6,
          b.x + 6,
          ground - h * 0.6 - 1,
          ground,
          (u, v) => twigs.some((c) => cap(u - b.x, v - base, c)),
          BED,
        );
      } else {
        // weed bends away from the pointer and out of the crab's way, is pressed down as it passes, and swings back
        const shy =
          ptr && Math.abs(b.x - ptr.x) < 9 && ptr.y > 1
            ? (Math.sign(b.x - ptr.x) || 1) * 7
            : 0;
        b.bend +=
          ((near ? (Math.sign(off) || 1) * 5 : shy) - b.bend) *
          Math.min(1, dt * 7);
        b.flat += ((near ? 0.75 : 0) - b.flat) * Math.min(1, dt * 9);
        for (let j = 0; j < 1 + (b.k % 4 ? 1 : 2); j++) {
          const high = (9 + 13 * hash(b.k * 5 + j, 7)) * (1 - b.flat) * low,
            foot = b.x + (j - 0.5) * 5;
          for (let r = Math.floor((base - high) / 2); r <= ground; r++) {
            // each half row has its own middle and leaves, left and right by turns
            const ends = [0.5, 1.5].map((d) => {
              const up = base - r * 2 - d,
                k = up / high;
              if (k > 1) return [1, 0];
              const mid =
                  foot +
                  b.bend * k * k +
                  Math.sin(t * 1.1 + b.k + j - up * 0.28) * (0.3 + 1.3 * k),
                leaf = Math.sin(up * 1.05 + j * 2);
              return [
                mid - 0.45 - 1.7 * Math.max(0, leaf) * (1 - k * 0.6),
                mid + 0.45 + 1.7 * Math.max(0, -leaf) * (1 - k * 0.6),
              ];
            });
            fill(
              s,
              foot - 14,
              foot + 14,
              r,
              r,
              (u, v) => {
                const [lo, hi] = ends[v % 2 > 1 ? 1 : 0];
                return u > lo && u < hi;
              },
              BED,
            );
          }
        }
      }
      if (!near && b.kind !== "star" && rand() < dt * (play ? 0.16 : 0.03))
        bubble(b.x, ground - 5 * low);
    }
    if (play) {
      // a snail on the sand line, which pulls into its shell when the crab or the pointer comes close
      const scared =
        Math.abs(snail.x - x) < reach + 3 ||
        (ptr && Math.abs(snail.x - ptr.x) < 8 && ptr.y > ground - 5);
      snail.hide = scared ? 0.8 : snail.hide - dt;
      if (snail.hide <= 0) {
        snail.x += snail.dir * dt * 1.4;
        if (snail.x < 7 || snail.x > cols - 8) snail.dir *= -1;
      }
      const d = snail.dir,
        out = snail.hide <= 0;
      fill(
        s,
        snail.x - 8,
        snail.x + 8,
        ground - 3,
        ground,
        (px, v) => {
          const u = (px - snail.x) * d,
            up = base - v;
          return (
            ((u + 0.5) / 3) ** 2 + ((up - 2.6) / 2.7) ** 2 < 1 ||
            (out && up < 1.1 && up > 0 && u > -4.5 && u < 5) ||
            (out && u > 4 && u < 5.2 && up > 0 && up < 3.6)
          );
        },
        DIM,
      );
      s.set(Math.round(snail.x - 0.5 * d - 0.5), ground - 1, "@", MID);
    }
    // fish cross the open water; they flee the pointer and the crab, ahead of it if it runs, and turn back rather than swim into it
    for (const f of fish) {
      const long = 6 * f.k,
        byPtr =
          ptr && Math.abs(f.x - ptr.x) < 6 + long && Math.abs(f.y - ptr.y) < 4;
      const near =
        Math.abs(f.x - x) < reach + long + 3 ? x : byPtr ? ptr!.x : null;
      if (near !== null) {
        if (f.dart <= 0 && byPtr) bubble(f.x, f.y - 1);
        f.dart = 0.6;
        f.v = Math.abs(f.v) * (f.x < near ? -1 : 1);
      }
      f.dart -= dt;
      const flee =
          f.dart > 0
            ? Math.max(Math.abs(f.v) * 5, near === x ? Math.abs(vx) * 1.2 : 0)
            : Math.abs(f.v),
        dir = Math.sign(f.v);
      f.x += dir * flee * dt;
      if (f.x < -long - 2 || f.x > cols + long + 2) {
        // gone; back from the side the crab is further from
        const left = x > cols / 2;
        f.x = left ? -long - 1 : cols + long + 1;
        f.v = Math.abs(f.v) * (left ? 1 : -1);
        f.dart = 0;
        f.y = 1.5 + 2 * f.k + rand() * Math.max(1, ground - 11); // the tail fin stays on the stage
      }
      const cy = f.y * 2 + Math.sin(t * 1.3 + f.v) * 0.8,
        wag = Math.sin(t * (f.dart > 0 ? 26 : 7) + f.v) * 0.7;
      const clear: Stage = {
        set: (c, r, ch, ink) => {
          if (Math.abs(c - x) > reach) s.set(c, r, ch, ink);
        },
      };
      fill(
        clear,
        f.x - long - 1,
        f.x + long + 1,
        cy / 2 - 3,
        cy / 2 + 3,
        (px, v) => {
          const u = ((px - f.x) * dir) / f.k,
            w = (v - cy) / f.k;
          return (
            (u / 4.2) ** 2 + (w / 2.2) ** 2 < 1 ||
            (u < -3 && u > -6.4 && Math.abs(w - wag) < 0.5 + (-3 - u) * 0.75)
          );
        },
        play ? DIM : BED,
      );
      clear.set(
        Math.floor(f.x + dir * 2.3 * f.k),
        Math.floor((cy - 0.4) / 2),
        "o",
        play ? HOT : MID,
      );
    }
    // bubbles rise and wobble, behind the crab; the pointer pops one it touches
    for (let k = bubbles.length - 1; k >= 0; k--) {
      const b = bubbles[k];
      if (b.life < 1) {
        if ((b.life -= dt * 5) <= 0) {
          bubbles.splice(k, 1);
          continue;
        }
      } else {
        b.y -= b.vy * dt;
        if (
          b.y < 0.5 ||
          (ptr && Math.abs(b.x - ptr.x) < 2 && Math.abs(b.y - ptr.y) < 1.5)
        )
          b.life = 0.99;
      }
      const c = Math.round(b.x + Math.sin(b.y * 1.3 + b.vx)),
        r = Math.round(b.y);
      if (Math.abs(c - x) > reach || r < brow - 3)
        s.set(
          c,
          r,
          b.life < 1 ? "*" : ground - b.y < 4 ? "." : "o",
          b.life < 1 ? MID : play ? DIM : BED,
        );
    }
  }

  // sand kicked up by feet, landings, taps and a pointer dragged along the bed
  function grains(dt: number, s: Stage) {
    if (play && ptr && ptr.y >= ground - 1 && swipe > 1 && rand() < dt * 30)
      puff(ptr.x, 1, 6);
    for (let k = dust.length - 1; k >= 0; k--) {
      const d = dust[k];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy -= 30 * dt;
      if ((d.life -= dt) <= 0 || d.y < 0) {
        dust.splice(k, 1);
        continue;
      }
      s.set(
        Math.round(d.x),
        ground - Math.round(d.y),
        d.y > 1.5 ? "'" : d.life > 0.3 ? ":" : ".",
        DIM,
      );
    }
  }

  function snap() {
    if (snapT < 0 && prep <= 0 && y === 0) {
      snapT = 0;
      snapSide = 0;
      prep = 0.11;
    }
  }

  const made = piece({ name: "crab", cols, rows, fps: 30, palette }, (t, s) => {
    const dt = clamp(t - last, 0, 0.05);
    if (t < last) taps.length = 0; // the clock starts over after a pause
    last = t;
    for (let k = Math.ceil(dt / 0.017); k > 0; k--)
      step(dt / Math.ceil(dt / 0.017), t);
    // nothing is drawn off the stage, wherever a jump or a falling pair of glasses puts it
    const on: Stage = {
      set: (c, r, ch, k) => {
        if (c >= 0 && c < cols && r >= 0 && r < rows) s.set(c, r, ch, k);
      },
    };
    for (let c = 0; c < cols; c++) s.set(c, ground, "_", play ? BED : DIM);
    seabed(t, dt, on);
    grains(dt, on);
    draw(t, on);
  });
  return {
    piece: made,
    point(col, row, follow = true) {
      if (ptr) {
        const d = Math.hypot(col - ptr.x, (row - ptr.y) * 2);
        swipe += Math.min(d, 6);
        if (d > 1.5) tries = 0;
      }
      ptr = { x: col, y: row, follow };
    },
    over(col, row) {
      return (
        Math.abs(col - x) < reach &&
        row > ground - 12 * size &&
        row <= ground + 1
      );
    },
    leave() {
      ptr = null;
      rest = 1.5;
    },
    snap,
    tap(col, row) {
      taps.push(last);
      while (last - taps[0] > 1.3) taps.shift();
      if (taps.length >= 3) {
        taps.length = 0;
        dance = 2.4;
        pounce = false;
        return;
      }
      if (Math.abs(col - x) < 14 * size && row > ground - 12 * size) {
        bang = 0.8;
        pop = 1;
        calm = 1.4;
        cv += 8;
        if (y === 0) vy = play ? 26 : 22;
        if (snapT < 0) {
          snapT = 0;
          snapSide = 0;
        }
        return;
      } // poked
      if (!play) return snap();
      pounce = true;
      puff(col, 7, 11);
      for (let k = 0; k < 4; k++)
        bubble(col + k * 2 - 3, Math.min(row, ground - 1));
    },
    shades(on, instant = false) {
      if (instant) Object.assign(gl, { on, show: on, y: 0, vy: 0, skew: 0 });
      else if (on !== gl.on)
        Object.assign(
          gl,
          on
            ? { on, show: true, y: Math.max(brow, 3), vy: 0 }
            : { on, vy: 16, y: Math.max(gl.y, 0.01) },
        );
    },
  };
}
