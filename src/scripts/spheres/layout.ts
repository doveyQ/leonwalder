// Finds room for each shape next to its text. The CSS decides which layout a
// window gets (--layout in stage.css); this file only measures the result.
import { clamp } from "./math";
import { HOLD, LAST_STOP, POINTER_END, type Extent } from "./shapes";

export type Place = { x: number; y: number; unit: number; floor: number };
// wide: text on the left, shape on the right. tall: shape above the text.
export type Layout = "wide" | "tall";

const CONTACT = LAST_STOP;
const BALL_RADIUS = 1.07; // in units, with the small spheres on its surface
const MIN_ROOM = 84; // px. With less height than this, a shape is not worth it.

type Box = { left: number; right: number; top: number; bottom: number };

function fit(room: Box, e: Extent, unit: number, y: number, floor: number): Place {
  const u = Math.min(unit, (room.right - room.left) / (2 * e.x), (room.bottom - room.top) / (e.up + e.down));
  const cy = clamp(y, room.top + e.up * u, Math.max(room.top + e.up * u, room.bottom - e.down * u));
  return { x: (room.left + room.right) / 2, y: cy, unit: u, floor: Math.min(floor, cy + 1.42 * u) };
}

// Where the ball fills the O of the name.
export function nameSlot(hero: HTMLElement) {
  const name = hero.querySelector<HTMLElement>("h1")!, slot = name.querySelector<HTMLElement>(".ball-slot")!;
  return {
    x: name.offsetLeft + slot.offsetLeft + slot.offsetWidth / 2,
    y: name.offsetTop + slot.offsetTop + slot.offsetHeight / 2,
    unit: slot.offsetWidth / 2 / BALL_RADIUS,
  };
}

// Returns null if the text does not fit on one screen.
export function placeShapes(
  layout: Layout, W: number, H: number, hero: HTMLElement, sections: HTMLElement[], extents: Extent[],
): Place[] | null {
  const places: Place[] = [];
  const ball = Math.min(H * 0.285, W * 0.172);
  const name = hero.querySelector<HTMLElement>("h1")!, intro = hero.querySelector<HTMLElement>("p")!;
  const headerEnd = 64;

  if (layout === "wide") {
    const o = nameSlot(hero);
    places.push({ ...o, floor: Math.min(H * 0.9, o.y + o.unit * 1.4) });
  } else {
    const room = { left: 20, right: W - 20, top: name.offsetTop + name.offsetHeight + 24, bottom: intro.offsetTop - Math.max(44, H * 0.09) };
    if (room.bottom - room.top < MIN_ROOM) return null;
    places.push(fit(room, extents[0], W * 0.38, (room.top + room.bottom) / 2, intro.offsetTop - Math.max(16, H * 0.04)));
  }

  for (let stop = 1; stop <= LAST_STOP; stop++) {
    const content = sections[stop - 1].querySelector<HTMLElement>(".content")!;

    if (layout === "wide") {
      const edge = content.offsetLeft;
      const css = getComputedStyle(content);
      const low = parseFloat(css.getPropertyValue("--low")), high = parseFloat(css.getPropertyValue("--high"));
      const height = content.offsetHeight;
      if (high + height > H - low) return null;
      content.style.top = `${Math.round(clamp(H * 0.48 - height / 2, high, H - low - height))}px`;
      const room = {
        left: edge + content.offsetWidth + Math.max(24, W * 0.03),
        right: W - edge,
        top: headerEnd + 12,
        bottom: H - Math.max(low, H * 0.1),
      };
      let unit = ball, y = H * 0.49;
      if (stop === CONTACT) {
        // The link ends level with the email address.
        const email = content.querySelector<HTMLElement>(".row")!;
        unit = Math.min(ball * 0.82, (room.right - room.left) / (2 * extents[stop].x));
        y = content.offsetTop + email.offsetTop + email.offsetHeight / 2 + POINTER_END[1] * unit;
      }
      places.push(fit(room, extents[stop], unit, y, H * 0.9));
      continue;
    }

    const top = Math.round(Math.min(H * (W < 600 ? 0.47 : 0.56), H - content.offsetHeight - 24));
    content.style.top = `${top}px`;
    const room = { left: 20, right: W - 20, top: headerEnd, bottom: top - 22 };
    if (room.bottom - room.top < MIN_ROOM) return null;
    places.push(fit(room, extents[stop], W * 0.33 * HOLD[stop].phone, (room.top + room.bottom) / 2, top - 12));
  }
  return places;
}
