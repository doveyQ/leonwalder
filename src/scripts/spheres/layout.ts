// Finds room for each shape next to its text. The CSS decides which layout a
// window gets (--layout in stage.css); this file only measures the result.
import { clamp } from "./math";
import { HOLD, LAST_STOP, type Extent } from "./shapes";

export type Place = { x: number; y: number; unit: number; floor: number };
export type Layout = "desk" | "side" | "phone";

const CONTACT = LAST_STOP;
const MIN_ROOM = 84; // px. With less height than this, a shape is not worth it.

type Box = { left: number; right: number; top: number; bottom: number };

function fit(room: Box, e: Extent, unit: number, y: number, floor: number): Place {
  const u = Math.min(unit, (room.right - room.left) / (2 * e.x), (room.bottom - room.top) / (e.up + e.down));
  const cy = clamp(y, room.top + e.up * u, Math.max(room.top + e.up * u, room.bottom - e.down * u));
  return { x: (room.left + room.right) / 2, y: cy, unit: u, floor: Math.min(floor, cy + 1.42 * u) };
}

// Returns null if the text does not fit on one screen.
export function placeShapes(
  layout: Layout, W: number, H: number, hero: HTMLElement, sections: HTMLElement[], extents: Extent[],
): Place[] | null {
  const deskUnit = Math.min(H * 0.285, W * 0.172);
  if (layout === "desk") {
    const heights = [0.48, 0.53, 0.53, 0.5, 0.54, 0.53, 0.47];
    return heights.map((h) => {
      const y = H * h;
      return { x: W / 2, y, unit: deskUnit, floor: Math.min(H * 0.9, y + deskUnit * 1.4) };
    });
  }

  const places: Place[] = [];
  const name = hero.querySelector<HTMLElement>("h1")!, intro = hero.querySelector<HTMLElement>("p")!;
  if (layout === "phone") {
    const room = { left: 20, right: W - 20, top: name.offsetTop + name.offsetHeight - 4, bottom: intro.offsetTop - 28 };
    if (room.bottom - room.top < MIN_ROOM) return null;
    places.push(fit(room, extents[0], W * 0.33, H * 0.54, intro.offsetTop - 14));
  } else {
    const y = H * 0.48;
    places.push({ x: W / 2, y, unit: deskUnit, floor: Math.min(H * 0.9, y + deskUnit * 1.4) });
  }

  for (let stop = 1; stop <= LAST_STOP; stop++) {
    const section = sections[stop - 1];
    const heading = section.querySelector<HTMLElement>(".heading")!;
    const body = section.querySelector<HTMLElement>(".body")!;
    const headingEnd = heading.offsetTop + heading.offsetHeight;
    const room = { left: 20, right: W - 20, top: headingEnd + 8, bottom: H - 20 };
    let unit = W * 0.33 * HOLD[stop].phone, y = H * 0.34;

    if (layout === "phone") {
      const top = Math.round(Math.min(H * (stop === CONTACT ? 0.7 : W < 600 ? 0.565 : 0.64), H - body.offsetHeight - 20));
      body.style.top = `${top}px`;
      room.bottom = top - 14;
    } else if (stop === CONTACT) {
      room.top = 60;
      room.bottom = body.offsetTop - 10;
      unit = H;
    } else {
      if (body.scrollHeight > body.clientHeight + 1) return null;
      room.right = body.offsetLeft - 20;
      room.bottom = body.offsetTop + body.offsetHeight;
      unit = H;
      y = (room.top + room.bottom) / 2;
    }
    // The pointer has to end right above the email button.
    if (stop === CONTACT) y = H;
    if (room.bottom - room.top < MIN_ROOM) return null;
    places.push(fit(room, extents[stop], unit, y, room.bottom));
  }
  return places;
}
