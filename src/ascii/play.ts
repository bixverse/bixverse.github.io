/* Plays the crab across its band. mount() from ascii.rest runs it: only while it is on screen and the tab is visible, and
   held on one frame while motion is paused, which is how it starts for a visitor who prefers reduced motion. The band itself takes no pointer events, so a finger
   scrolls the page over it; the crab hears the pointer from the window. */
import { mount } from "ascii.rest";
import type { Frame } from "ascii.rest";
import { MAX } from "ascii.rest/kit";
import { crab, type Crab } from "./crab";
import { INKS, layers } from "./layers";

export function play(el: HTMLElement) {
  const foot = el.dataset.crab === "foot",
    zone = (foot ? el : el.closest("section")) ?? el,
    hand = foot ? el.parentElement! : zone;
  const root = document.documentElement,
    light = () => root.dataset.theme === "light";
  const live = document.createElement("div");
  live.className = "crab-live";
  const pres = INKS.map((ink) =>
    live.appendChild(
      Object.assign(document.createElement("pre"), { className: `a-${ink}` }),
    ),
  );
  let it: Crab | null = null,
    stop: (() => void) | null = null,
    cw = 8,
    lh = 16,
    cols = 0,
    rows = 0,
    away = 0;

  const start = () => {
    if (!it || stop || document.documentElement.dataset.motion === "paused")
      return;
    const frame = it.piece.default(),
      color = new Uint8Array(cols * rows);
    const layered = (): Frame => (t) => {
      const texts = layers(frame(t, { color }), color);
      for (let i = 1; i < pres.length; i++)
        if (pres[i].textContent !== texts[i]) pres[i].textContent = texts[i];
      return texts[0];
    };
    stop = mount(
      pres[0],
      { meta: { ...it.piece.meta, palette: undefined }, default: layered },
      { motion: true },
    ); // Base.astro has already weighed reduced motion
  };
  const halt = () => {
    stop?.();
    stop = null;
  };
  const build = () => {
    const probe = pres[0].appendChild(
      Object.assign(document.createElement("span"), {
        textContent: "0".repeat(20),
      }),
    );
    cw = probe.getBoundingClientRect().width / 20 || cw;
    lh = parseFloat(getComputedStyle(live).lineHeight) || lh;
    probe.remove();
    const c = Math.min(MAX.cols, Math.floor(el.clientWidth / cw)),
      r = Math.min(MAX.rows, Math.floor(el.clientHeight / lh)); // the kit throws above MAX
    if ((c === cols && r === rows) || c < 20 || r < 6) return;
    halt();
    cols = c;
    rows = r;
    it = crab(
      cols,
      rows,
      Math.min(
        (cols * 0.55) / 48,
        ((rows - (foot ? 4 : 1)) * 2) / (foot ? 28 : 27),
        1.25,
      ),
      { seed: foot ? 2 : 1, sand: foot ? 2 : 0 },
    );
    el.classList.add("on"); // only now, so the still stays if the crab cannot be built
    it.shades(light(), true);
    if (!foot) setTimeout(() => it?.snap(), 350); // a hello, so it is seen to move at once
    still();
    start();
  };
  // one frame by hand, for when motion is paused; mount() draws the rest
  const still = () => {
    const color = new Uint8Array(cols * rows);
    layers(it!.piece.default()(0, { color }), color).forEach((text, i) => {
      pres[i].textContent = text;
    });
  };
  // on the light page the crab wears sunglasses: they drop on, or are simply there when nothing is to move
  new MutationObserver(() => {
    const held = !playing();
    it?.shades(light(), held);
    if (it && held) still();
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  // stage cells under a pointer
  const cell = (e: PointerEvent) => {
    const b = live.getBoundingClientRect();
    return [(e.clientX - b.left) / cw, (e.clientY - b.top) / lh] as const;
  };
  const inZone = (e: PointerEvent) => {
    const b = zone.getBoundingClientRect();
    return e.clientY >= b.top && e.clientY <= b.bottom;
  };
  const playing = () => !!stop;
  const point = (e: PointerEvent) => {
    clearTimeout(away);
    it?.point(...cell(e), inZone(e));
    if (e.pointerType !== "mouse")
      away = window.setTimeout(() => it?.leave(), 2600); // a finger lifts; it goes back to its own business
  };
  // a finger only speaks to the crab once it is clear that it is not scrolling: a sideways drag leads it, a tap is a tap
  let down: { x: number; y: number; led: boolean } | null = null;
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") {
        hand.style.cursor =
          playing() && (foot ? inZone(e) : it?.over(...cell(e)))
            ? "pointer"
            : "";
        return point(e);
      }
      if (!down || !e.isPrimary) return;
      const dx = Math.abs(e.clientX - down.x);
      if (dx > 8 && dx > Math.abs(e.clientY - down.y)) down.led = true;
      if (down.led) point(e);
    },
    { passive: true },
  );
  addEventListener(
    "pointerdown",
    (e) => {
      if (!playing() || !e.isPrimary) return;
      if (e.pointerType !== "mouse")
        down = inZone(e) ? { x: e.clientX, y: e.clientY, led: false } : null;
      else {
        point(e);
        if (inZone(e)) it?.tap(...cell(e));
      }
    },
    { passive: true },
  );
  addEventListener(
    "pointerup",
    (e) => {
      if (e.pointerType === "mouse" || !e.isPrimary || !down) return;
      if (
        playing() &&
        Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10 &&
        !down.led
      ) {
        point(e);
        it?.tap(...cell(e));
      }
      down = null;
    },
    { passive: true },
  );
  addEventListener("pointercancel", (e) => {
    if (e.isPrimary) down = null;
  });
  document.documentElement.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") it?.leave();
  }); // a lifted finger leaves at once; the timer above handles it
  document.addEventListener("bix:motion", (e) =>
    (e as CustomEvent<boolean>).detail ? halt() : start(),
  );

  // glyphs are measured once the mono font is in, and again whenever the band changes size
  document.fonts.ready.then(() => {
    el.append(live);
    build();
    new ResizeObserver(build).observe(el);
  });
}
