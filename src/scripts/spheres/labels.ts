// On wide screens the words belong to the shapes and move with them.
import { bobAt } from "./draw";
import type { Place } from "./layout";
import { clamp } from "./math";
import { CAMERA, HOLD, rotate, yawAt } from "./shapes";

// `side` is where the text is: left of the anchor, right of it, or centred below.
type Anchor = { stop: number; at: [number, number, number]; side: "left" | "right" | "below"; gap?: number };

const ANCHORS: Record<string, Anchor> = {
  "about-right": { stop: 1, at: [1.02, 0.5, 0], side: "right" },
  "about-left": { stop: 1, at: [-1.02, 0.28, 0], side: "left" },
  "education-right": { stop: 2, at: [1.36, 0.3, 0], side: "right" },
  "education-left": { stop: 2, at: [-1.36, -0.42, 0], side: "left" },
  "experience-1": { stop: 3, at: [-2.13, -0.42, 0], side: "below" },
  "experience-2": { stop: 3, at: [-0.71, -0.42, 0], side: "below" },
  "experience-3": { stop: 3, at: [0.71, -0.42, 0], side: "below" },
  "experience-4": { stop: 3, at: [2.13, -0.42, 0], side: "below" },
  "project-left": { stop: 4, at: [-1.42, 0.5, 0], side: "left" },
  "project-right": { stop: 4, at: [1.42, 0.5, 0], side: "right" },
  "leaf-1": { stop: 4, at: [-1.62, -0.94, 0], side: "below" },
  "leaf-2": { stop: 4, at: [-0.98, -0.94, 0], side: "below" },
  "leaf-3": { stop: 4, at: [-0.34, -0.94, 0], side: "below" },
  "leaf-4": { stop: 4, at: [0.34, -0.94, 0], side: "below" },
  "leaf-5": { stop: 4, at: [0.98, -0.94, 0], side: "below" },
  "leaf-6": { stop: 4, at: [1.62, -0.94, 0], side: "below" },
  "interest-1": { stop: 5, at: [-0.86, 0.46, 0.35], side: "left", gap: 0.5 },
  "interest-2": { stop: 5, at: [0.9, 0.42, -0.35], side: "right", gap: 0.5 },
  "interest-3": { stop: 5, at: [-0.8, -0.7, -0.35], side: "left", gap: 0.5 },
  "interest-4": { stop: 5, at: [0.84, -0.74, 0.35], side: "right", gap: 0.5 },
  contact: { stop: 6, at: [0, -0.98, 0], side: "below" },
};

type Label = Anchor & { el: HTMLElement; half: number; min: number };

export class Labels {
  private labels: Label[] = [];

  // Reads sizes once, so that moving the labels never forces a layout.
  measure(sections: HTMLElement[]) {
    this.labels = Array.from(document.querySelectorAll<HTMLElement>("[data-label]"), (el) => {
      const anchor = ANCHORS[el.dataset.label!];
      const heading = sections[anchor.stop - 1].querySelector<HTMLElement>(".heading")!;
      return {
        ...anchor,
        el,
        half: el.offsetHeight / 2,
        // Text on the left must stay below the section title.
        min: anchor.side === "left" ? heading.offsetTop + heading.offsetHeight + 14 : 72,
      };
    });
  }

  clear() {
    for (const { el } of this.labels) el.style.transform = "";
    this.labels = [];
  }

  move(progress: number, time: number, place: Place) {
    for (const { el, stop, at, side, gap = 0, half, min } of this.labels) {
      if (Math.abs(progress - stop) > 0.3) continue;
      const { yaw, pitch } = HOLD[stop];
      // Shapes that are held at an angle keep their text still; the others carry it along.
      const p = yaw
        ? rotate([at[0] * Math.cos(yaw), at[1], at[0] * Math.sin(yaw)], yaw, pitch)
        : rotate(at, yawAt(stop, time), pitch);
      const m = CAMERA / (CAMERA - p[2]), U = place.unit;
      const x = place.x + (p[0] * m + (side === "right" ? gap : -gap)) * U;
      const y = place.y - (p[1] + bobAt(time)) * m * U;
      const shift = side === "below" ? "-50%, 0" : side === "left" ? "-100%, -50%" : "0, -50%";
      const top = side === "below" ? y : clamp(y, min + half, Infinity);
      el.style.transform = `translate(${x.toFixed(1)}px, ${top.toFixed(1)}px) translate(${shift})`;
    }
  }
}
