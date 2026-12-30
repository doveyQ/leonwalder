// Scroll position to section progress, and jumps to a section.
import { clamp, smooth } from "./math";
import { LAST_STOP } from "./shapes";

// Screens of scrolling per section. The track height in stage.css uses it too.
export const STEP = 1.25;

export const rawProgress = (height: number) => clamp(window.scrollY / (STEP * height), 0, LAST_STOP);

// Adds a short rest at every stop.
export function restingProgress(raw: number) {
  const n = Math.floor(raw);
  return n + smooth((raw - n - 0.14) / 0.72);
}

export function scrollToStop(stop: number, height: number, behavior: ScrollBehavior) {
  window.scrollTo({ top: Math.round(stop * STEP * height), behavior });
}
