// Projects, sorts and draws the spheres for one frame.
import type { Place } from "./layout";
import { clamp, mix, smooth } from "./math";
import { buildShapes, CAMERA, extentOf, fib, HOLD, LAST_STOP, lit, MAIN, NONE, rotate, SEAM, yawAt, type Point } from "./shapes";
import { shadowSprite, sphereSprite } from "./sprite";
import type { Palette } from "./theme";

export type Frame = {
  progress: number; // 0 to 6, in scroll stops
  time: number; // seconds
  dt: number; // milliseconds
  places: Place[];
  // The row of text under the mouse: its part of the shape stands out.
  hover: { stop: number; row: number } | null;
  mouse: { x: number; y: number } | null;
  palette: Palette;
  // While the theme changes: spheres below `front` still have the old colours.
  previous: { palette: Palette; front: number } | null;
};

function placeAt(places: Place[], progress: number): Place {
  const a = Math.min(LAST_STOP - 1, Math.floor(progress)), t = smooth(progress - a);
  const p = places[a], q = places[a + 1];
  return {
    x: mix(p.x, q.x, t),
    y: mix(p.y, q.y, t),
    unit: mix(p.unit, q.unit, t),
    floor: mix(p.floor, q.floor, t),
  };
}

export class Spheres {
  private shapes = buildShapes();
  private count = this.shapes[0].length;
  readonly extents = this.shapes.map(extentOf);

  // Per sphere: the direction it drifts in flight, and how late it leaves.
  private drift = Array.from({ length: this.count }, (_, i) => fib(this.count, (i * 379) % this.count));
  private delay = Array.from({ length: this.count }, (_, i) => ((i * 0.61803) % 1) * 0.28);

  private pushed = new Float32Array(this.count * 2);
  private spheres = Array.from({ length: this.count }, () => ({
    x: 0, y: 0, z: 0, r: 0, from: 0, to: 0, blend: 0, shade: 0,
  }));
  private glow = Array.from({ length: LAST_STOP + 1 }, () => [0, 0, 0, 0]);
  private order = this.spheres.slice();

  draw(x: CanvasRenderingContext2D, f: Frame) {
    const s = clamp(f.progress, 0, LAST_STOP);
    const a = Math.min(LAST_STOP - 1, Math.floor(s)), b = a + 1, t = s - a;
    const { x: cx, y: cy, unit: U, floor } = placeAt(f.places, s);
    const bob = Math.sin(f.time * 1.1) * 0.03;
    const yawA = yawAt(a, f.time), yawB = yawAt(b, f.time);
    const pitchA = HOLD[a].pitch, pitchB = HOLD[b].pitch;
    const ease = 1 - Math.exp(-f.dt / 90);

    this.glow.forEach((rows, stop) =>
      rows.forEach((now, row) => {
        const goal = f.hover?.stop === stop && f.hover.row === row ? 1 : 0;
        rows[row] = f.time ? now + (goal - now) * ease : goal;
      }),
    );
    // Rows grow a little when lit, and the other rows step back.
    const glowA = this.glow[a], glowB = this.glow[b];
    const maxA = Math.max(...glowA), maxB = Math.max(...glowB);
    const grow = (p: Point, glow: number[]) => {
      const g = p[8] === NONE ? 0 : glow[p[8]] * 0.05;
      return g ? [p[0] + p[5] * g, p[1] + p[6] * g, p[2] + p[7] * g] : p;
    };
    const dim = (p: Point, glow: number[], max: number) => (p[8] === NONE ? 0 : (max - glow[p[8]]) * 0.45);

    for (let i = 0; i < this.count; i++) {
      const p = this.shapes[a][i], q = this.shapes[b][i], drift = this.drift[i], o = this.spheres[i];
      // The upper slab of the stack lands after the lower one.
      const late = b === 2 && q[1] > 0.05 ? 0.3 : 0;
      const go = smooth((t - this.delay[i] - late) / (0.72 - late));
      const arc = 4 * go * (1 - go);
      const A = rotate(grow(p, glowA), yawA, pitchA), B = rotate(grow(q, glowB), yawB, pitchB);
      const wx = mix(A[0], B[0], go) + drift[0] * arc * 0.75;
      const wy = mix(A[1], B[1], go) + drift[1] * arc * 0.55 + bob;
      const wz = mix(A[2], B[2], go) + drift[2] * arc * 0.75;
      const near = CAMERA / (CAMERA - wz), radius = mix(p[3], q[3], go);
      const sx = cx + wx * near * U, sy = cy - wy * near * U;

      // Spheres near the mouse move aside.
      let px = 0, py = 0;
      if (f.mouse) {
        const dx = sx - f.mouse.x, dy = sy - f.mouse.y, d = Math.hypot(dx, dy) || 1;
        const force = Math.pow(Math.max(0, 1 - d / 120), 2) * 46;
        px = (dx / d) * force;
        py = (dy / d) * force;
      }
      this.pushed[i * 2] += (px - this.pushed[i * 2]) * ease;
      this.pushed[i * 2 + 1] += (py - this.pushed[i * 2 + 1]) * ease;

      o.x = sx + this.pushed[i * 2];
      o.y = sy + this.pushed[i * 2 + 1];
      o.z = wz + radius * 0.5;
      o.r = radius * near * U;
      o.from = p[4];
      o.to = q[4];
      o.blend = p[4] === q[4] ? 0 : Math.round(go * 4);
      o.shade = Math.round(
        5 * clamp(mix(lit(p, yawA, pitchA) - dim(p, glowA, maxA), lit(q, yawB, pitchB) - dim(q, glowB, maxB), go), 0, 1),
      );
    }

    // Soft shadow on the floor.
    const dusk = shadowSprite();
    x.globalAlpha = (f.palette.dark ? 0.11 : 0.04);
    for (let i = 0; i < this.count; i += 5) {
      const o = this.spheres[i], w = U * 0.52 + o.r;
      x.drawImage(dusk, cx + (o.x - cx) * 0.96 - w / 2, floor + o.z * U * 0.09 - w * 0.09, w, w * 0.18);
    }
    x.globalAlpha = 1;

    const paletteAt = (y: number) => (f.previous && y > f.previous.front ? f.previous.palette : f.palette);
    // A dark core hides the far side of the ball.
    let core = clamp(1 - s * 5, 0, 1);
    this.order.sort((m, n) => m.z - n.z);
    for (const o of this.order) {
      if (core && o.z > 0) {
        const R = U * 0.955;
        x.globalAlpha = core;
        x.drawImage(sphereSprite(paletteAt(cy), SEAM, MAIN, 2, 1, 512), cx - R, cy - bob * U - R, R * 2, R * 2);
        x.globalAlpha = 1;
        core = 0;
      }
      if (o.r < 0.4) continue;
      const size = o.r > 44 ? 512 : 96, palette = paletteAt(o.y);
      const image =
        o.blend === 0 ? sphereSprite(palette, o.from, o.from, 0, o.shade, size)
        : o.blend === 4 ? sphereSprite(palette, o.to, o.to, 0, o.shade, size)
        : sphereSprite(palette, o.from, o.to, o.blend, o.shade, size);
      x.drawImage(image, o.x - o.r, o.y - o.r, o.r * 2, o.r * 2);
    }
  }
}
