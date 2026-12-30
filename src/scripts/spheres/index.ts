// Runs the stage: measures the page, follows the scroll position, draws.
import { sections as list } from "../../content/site";
import { Spheres } from "./draw";
import { nameSlot, placeShapes, type Layout, type Place } from "./layout";
import { clamp, mix, smooth } from "./math";
import { rawProgress, restingProgress, scrollToStop } from "./scroll";
import { readPalette, type Palette } from "./theme";

const root = document.documentElement;
const stage = document.querySelector<HTMLElement>(".stage")!;
const canvas = stage.querySelector("canvas")!;
const context = canvas.getContext("2d")!;
const hero = stage.querySelector<HTMLElement>(".hero")!;
const toTop = stage.querySelector<HTMLElement>(".to-top")!;
const sections = list.map((s) => document.getElementById(s.id)!);
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-jump]"));
const still = matchMedia("(prefers-reduced-motion: reduce)");

const spheres = new Spheres();

let W = 0, H = 0, density = 1;
let layout: Layout = "wide";
let places: Place[] | null = null; // null: plain document, no stage
let progress = 0, near = -1;
let frame = 0, last = 0;
let mouse: { x: number; y: number } | null = null;
let hover: { stop: number; row: number } | null = null;
let palette = readPalette();
let wave: { t: number; from: Palette } | null = null; // the theme is changing

// Tall layout: when the page opens, the ball drops out of the name's O.
const DROP_WAIT = 0.6, DROP_END = 2.6; // seconds
let dropTime = 0;
let slot = { x: 0, y: 0, unit: 0 };

function dropping(ball: Place): Place {
  const t = Math.max(0, dropTime - DROP_WAIT);
  // A soft spring: it falls a little too far and comes back.
  const fall = 1 - Math.exp(-5 * t) * (Math.cos(7 * t) + (5 / 7) * Math.sin(7 * t));
  const size = Math.min(1, fall);
  return { x: mix(slot.x, ball.x, size), y: mix(slot.y, ball.y, fall), unit: mix(slot.unit, ball.unit, size), floor: ball.floor };
}

const stopOf = (hash: string) => list.findIndex((s) => `#${s.id}` === hash) + 1;

function show(el: HTMLElement, amount: number) {
  el.style.opacity = String(amount);
  // Hidden parts must not take clicks or keyboard focus.
  el.style.visibility = amount < 0.01 ? "hidden" : "visible";
}

function measure() {
  const before = places ? rawProgress(H) : null;
  root.classList.add("staged");
  W = stage.clientWidth;
  H = stage.clientHeight;
  layout = getComputedStyle(root).getPropertyValue("--layout").trim() as Layout;
  for (const s of sections) s.querySelector<HTMLElement>(".content")!.style.top = "";
  places = placeShapes(layout, W, H, hero, sections, spheres.extents);

  if (!places) {
    root.classList.remove("staged");
    for (const el of [hero, toTop, ...sections, ...stage.querySelectorAll(".content")]) el.removeAttribute("style");
    near = -1;
    return;
  }

  slot = nameSlot(hero);

  // At most 2x, and never more than about 9 million pixels.
  density = Math.min(2, devicePixelRatio || 1, Math.sqrt(9e6 / (W * H)));
  canvas.width = Math.round(W * density);
  canvas.height = Math.round(H * density);

  // Stay at the same section when the window changes size.
  if (before !== null) scrollToStop(before, H, "instant");
  render(performance.now());
}

function setNear(stop: number) {
  if (stop === near) return;
  const first = near === -1;
  near = stop;
  for (const a of links) a.setAttribute("aria-current", String(Number(a.dataset.jump) === stop));
  if (!first) history.replaceState(history.state, "", stop ? `#${list[stop - 1].id}` : location.pathname + location.search);
}

function render(now: number) {
  cancelAnimationFrame(frame);
  frame = 0;
  if (!places) return;
  const dt = clamp(now - (last || now), 8, 50);
  last = now;

  const raw = rawProgress(H), goal = restingProgress(raw);
  if (still.matches) progress = Math.round(raw);
  else progress += (goal - progress) * (1 - Math.exp(-dt / 170));
  if (Math.abs(goal - progress) < 0.0005) progress = goal;
  setNear(Math.round(progress));

  if (wave) {
    wave.t += dt / 650;
    if (wave.t >= 1 || still.matches) wave = null;
  }

  dropTime = still.matches ? DROP_END : dropTime + dt / 1000;
  const drops = layout === "tall" && dropTime < DROP_END;

  const time = still.matches ? 0 : now / 1000;
  context.setTransform(density, 0, 0, density, 0, 0);
  context.clearRect(0, 0, W, H);
  spheres.draw(context, {
    progress, time, dt, palette, hover,
    places: drops ? [dropping(places[0]), ...places.slice(1)] : places,
    mouse: still.matches || layout === "tall" ? null : mouse,
    // The new colours run down through the spheres.
    previous: wave && { palette: wave.from, front: smooth(wave.t) * H * 1.1 - 20 },
  });

  show(hero, clamp(1 - progress * 3.2, 0, 1));
  hero.style.transform = `translateY(${-progress * H * 0.16}px)`;
  show(toTop, clamp(progress * 4 - 1, 0, 1));
  sections.forEach((el, i) => show(el, clamp(1 - (Math.abs(progress - i - 1) - 0.06) * 7, 0, 1)));

  if (!still.matches) wake();
}

function wake() {
  if (!frame && places && !document.hidden) frame = requestAnimationFrame(render);
}

function jump(stop: number, behavior: ScrollBehavior) {
  scrollToStop(stop, H, still.matches ? "instant" : behavior);
  wake();
}

for (const a of links)
  a.addEventListener("click", (e) => {
    if (!places || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    jump(Number(a.dataset.jump), "smooth");
  });

addEventListener("scroll", wake, { passive: true });
addEventListener("hashchange", () => places && jump(stopOf(location.hash), "smooth"));
document.addEventListener("visibilitychange", () => {
  cancelAnimationFrame(frame);
  frame = 0;
  last = 0;
  wake();
});
document.addEventListener("pointermove", (e) => {
  mouse = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null;
});
root.addEventListener("pointerleave", () => (mouse = null));

// Pointing at a row of text lights up its part of the shape.
sections.forEach((section, i) => {
  section.querySelectorAll<HTMLElement>("[data-row]").forEach((el) => {
    const light = () => {
      hover = { stop: i + 1, row: Number(el.dataset.row) };
      wake();
    };
    const clear = () => {
      hover = null;
      wake();
    };
    el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && light());
    el.addEventListener("pointerleave", clear);
    el.addEventListener("focusin", light);
    el.addEventListener("focusout", clear);
  });
});
still.addEventListener("change", wake);

new MutationObserver(() => {
  const next = readPalette();
  if (next.key === palette.key) return;
  wave = { t: 0, from: palette };
  palette = next;
  wake();
}).observe(root, { attributeFilter: ["data-theme"] });

// Go straight to the section in the address, without a flight from the ball.
measure();
if (places) {
  if (stopOf(location.hash)) scrollToStop(stopOf(location.hash), H, "instant");
  progress = restingProgress(rawProgress(H));
  render(performance.now());
}

let timer = 0;
new ResizeObserver(() => {
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    // In the plain layout the stage grows with its text, so compare the window.
    measure();
  }, 60);
}).observe(root);
document.fonts?.ready.then(measure);
