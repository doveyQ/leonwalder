// The shapes the spheres build, one per scroll stop:
// 0 ball, 1 node and grid, 2 stack, 3 linked list, 4 tree, 5 graph, 6 pointer.
import { clamp, mix } from "./math";

type Vec = [number, number, number];

// x, y, z, radius, colour, the surface normal (0, 0, 0 for flat lighting), and
// the row of text the sphere belongs to (NONE if it belongs to no row).
export type Point = [number, number, number, number, number, number, number, number, number];
export const NONE = -1;

export const SEAM = 0;
export const MAIN = 1;
export const LINK = 2;

export const CAMERA = 8;
export const LAST_STOP = 6;

// How each shape is held, and its size on a phone relative to the ball.
export const HOLD = [
  { yaw: 0.5, pitch: 0.16, sway: 0, phone: 1 },
  { yaw: 0.6, pitch: 0.34, sway: 0.08, phone: 0.92 },
  { yaw: 0.62, pitch: 0.36, sway: 0.1, phone: 0.92 },
  { yaw: 0, pitch: 0.1, sway: 0.16, phone: 0.8 },
  { yaw: 0, pitch: 0.06, sway: 0.07, phone: 0.7 },
  { yaw: 0, pitch: 0.08, sway: 0.26, phone: 0.9 },
  { yaw: 0, pitch: 0.06, sway: 0.14, phone: 0.75 },
];

export const yawAt = (stop: number, time: number) =>
  HOLD[stop].yaw + (stop ? Math.sin(time * 0.7) * HOLD[stop].sway : time * 0.28);

export function rotate(p: ArrayLike<number>, yaw: number, pitch: number): Vec {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x = p[0] * cy + p[2] * sy;
  const z = -p[0] * sy + p[2] * cy;
  return [x, p[1] * cp - z * sp, p[1] * sp + z * cp];
}

// Even distribution of n points on a unit sphere.
export function fib(n: number, i: number): Vec {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.399963;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}

const lerp = (a: Vec, b: Vec, t: number): Vec => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];
const distance = (a: ArrayLike<number>, b: ArrayLike<number>) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const cluster = ([x, y, z]: Vec, R: number, n: number, row = NONE): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const p = fib(n, i);
    return [x + p[0] * R, y + p[1] * R, z + p[2] * R, (R * 2) / Math.sqrt(n), MAIN, ...p, row];
  });

const chain = ([a, b]: [Vec, Vec], n: number, r0: number, r1: number): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return [...lerp(a, b, t), mix(r0, r1, t), LINK, 0, 0, 0, NONE];
  });

// The free stretch between two clusters with radius ra and rb.
const between = (a: Vec, b: Vec, ra: number, rb: number): [Vec, Vec] => {
  const d = distance(a, b);
  return [lerp(a, b, (ra + 0.07) / d), lerp(a, b, 1 - (rb + 0.07) / d)];
};

const NODES = {
  experience: [[-1.38, 0.52, 0], [-0.46, -0.52, 0], [0.46, 0.52, 0], [1.38, -0.52, 0]] as Vec[],
  root: [0, 1, 0] as Vec,
  kids: [[-0.98, 0.22, 0], [0.98, 0.22, 0]] as Vec[],
  leaves: [-1.62, -0.98, -0.34, 0.34, 0.98, 1.62].map((x): Vec => [x, -0.72, 0.1]),
  interests: [[-0.86, 0.46, 0.35], [0.9, 0.42, -0.35], [-0.8, -0.7, -0.35], [0.84, -0.74, 0.35]] as Vec[],
  contact: [0.78, 0.36, 0] as Vec,
};

function ball(): Point[] {
  const seam: Vec[] = [];
  const ring = (n: number, f: (c: number, s: number) => Vec) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      seam.push(f(Math.cos(a), Math.sin(a)));
    }
  };
  const side = 0.74, k = Math.sqrt(1 - side * side);
  ring(60, (c, s) => [0, c, s]);
  ring(60, (c, s) => [c, 0, s]);
  ring(40, (c, s) => [side, c * k, s * k]);
  ring(40, (c, s) => [-side, c * k, s * k]);

  const kept: Vec[] = [];
  for (const p of seam) if (kept.every((q) => distance(p, q) > 0.075)) kept.push(p);

  const out = kept.map((p): Point => [p[0] * 0.99, p[1] * 0.99, p[2] * 0.99, 0.05, SEAM, ...p, NONE]);
  for (let i = 0; i < 820; i++) {
    const p = fib(820, i);
    if (kept.every((q) => distance(p, q) > 0.086)) out.push([...p, 0.0635, MAIN, ...p, NONE]);
  }
  return out;
}

function nodeAndGrid(): Point[] {
  const out: Point[] = [[0, 0.3, 0, 0.62, MAIN, 0, 0, 0, NONE]];
  for (let j = 0; j < 27; j++)
    for (let i = 0; i < 27; i++)
      out.push([(i - 13) * 0.082, -0.76, (j - 13) * 0.082, 0.023, LINK, 0, 0, 0, NONE]);
  return out;
}

function stack(): Point[] {
  const out: Point[] = [];
  for (const y of [-0.62, 0.12])
    for (let l = 0; l < 2; l++)
      for (let j = 0; j < 13; j++)
        for (let i = 0; i < 13; i++)
          out.push([
            (i - 6) * 0.135, y + l * 0.13, (j - 6) * 0.135, 0.069, MAIN,
            (i - 6) / 12, l ? 0.8 : -0.4, (j - 6) / 12, y > 0 ? 0 : 1,
          ]);
  return out;
}

function linkedList(): Point[] {
  const E = NODES.experience;
  const out = E.flatMap((p, i) => cluster(p, 0.37, 150, i));
  for (let i = 0; i < 3; i++) out.push(...chain(between(E[i], E[i + 1], 0.37, 0.37), 9, 0.018, 0.046));
  return out;
}

function tree(): Point[] {
  const { root, kids, leaves } = NODES;
  const out = cluster(root, 0.25, 90);
  kids.forEach((kid, i) => {
    out.push(...cluster(kid, 0.29, 120, i), ...chain(between(root, kid, 0.25, 0.29), 13, 0.027, 0.027));
    for (const leaf of leaves.slice(i * 3, i * 3 + 3))
      out.push(...cluster(leaf, 0.145, 44, i), ...chain(between(kid, leaf, 0.29, 0.145), 8, 0.022, 0.022));
  });
  return out;
}

function graph(): Point[] {
  const G = NODES.interests;
  const out = G.flatMap((p, i) => cluster(p, 0.31, 130, i));
  for (let a = 0; a < 4; a++)
    for (let b = a + 1; b < 4; b++)
      out.push(...chain(between(G[a], G[b], 0.31, 0.31), 22, 0.023, 0.023));
  return out;
}

// One node whose link swings down to the left, where the email address is.
export const POINTER_END: Vec = [-1.24, -0.52, 0];
function pointer(): Point[] {
  const a: Vec = [0.33, 0.52, 0], b: Vec = [-0.75, 1.15, 0.3], c: Vec = [-0.1, -0.56, 0.3];
  const path = Array.from({ length: 401 }, (_, i): Vec => {
    const t = i / 400, u = 1 - t;
    const at = (k: number) =>
      u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * POINTER_END[k];
    return [at(0), at(1), at(2)];
  });
  const along = [0];
  for (let i = 1; i < path.length; i++) along.push(along[i - 1] + distance(path[i], path[i - 1]));

  const n = 30, out = cluster(NODES.contact, 0.42, 190);
  let at = 0;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    // Steps grow with the spheres, so the gaps stay even.
    const goal = along[along.length - 1] * mix(t, t * t, 0.35);
    while (at < along.length - 1 && along[at] < goal) at++;
    out.push([...path[at], mix(0.02, 0.056, t), LINK, 0, 0, 0, NONE]);
  }
  return out;
}

export function buildShapes(): Point[][] {
  const all = [ball(), nodeAndGrid(), stack(), linkedList(), tree(), graph(), pointer()];
  const count = Math.max(...all.map((a) => a.length));
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Every sphere has a place in every shape. Places are dealt out at random so
  // the flights cross. Shapes with fewer places hold several spheres in one.
  return all.map((points, stop) => {
    const deal = Array.from({ length: count }, (_, i) => i);
    if (stop)
      for (let i = count - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [deal[i], deal[j]] = [deal[j], deal[i]];
      }
    const out: Point[] = [];
    deal.forEach((slot, i) => (out[slot] = points[i % points.length]));
    return out;
  });
}

export type Extent = { x: number; up: number; down: number };

// How far a shape reaches from its centre while it sways and bobs, in shape units.
export function extentOf(points: Point[], stop: number): Extent {
  const e = { x: 0, up: 0, down: 0 };
  const { yaw, pitch, sway } = HOLD[stop];
  for (const swing of [-1, 0, 1])
    for (const p of points) {
      const [x, y, z] = rotate(p, yaw + swing * sway, pitch);
      const m = CAMERA / (CAMERA - z);
      e.x = Math.max(e.x, (Math.abs(x) + p[3]) * m);
      e.up = Math.max(e.up, (y + p[3]) * m);
      e.down = Math.max(e.down, (p[3] - y) * m);
    }
  return { x: e.x, up: e.up + 0.03, down: e.down + 0.03 };
}

// Brightness 0 to 1: spheres on the lit side of their cluster are brighter.
export function lit(p: Point, yaw: number, pitch: number) {
  if (!p[5] && !p[6] && !p[7]) return 0.95;
  const [x, y, z] = rotate([p[5], p[6], p[7]], yaw, pitch);
  return clamp(0.56 + (x * -0.34 + y * 0.55 + z * 0.5) * 0.6, 0, 1);
}
