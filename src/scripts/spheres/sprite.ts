// One matte sphere, shaded once per colour and brightness, then reused.
import { clamp, mix } from "./math";
import type { Palette } from "./theme";

const cache = new Map<string, HTMLCanvasElement>();

function canvas(size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return { c, x: c.getContext("2d")! };
}

// Colour is `blend` quarters of the way from colour a to colour b; shade is 0 to 5.
export function sphereSprite(
  palette: Palette, a: number, b: number, blend: number, shade: number, size: number,
) {
  const key = `${palette.key}_${a}_${b}_${blend}_${shade}_${size}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const { c, x } = canvas(size);
  const image = x.createImageData(size, size), d = image.data;
  const R = size / 2 - 1, k = 0.46 + shade * 0.108;
  const colour = palette.spheres[a].map((n, i) => mix(n, palette.spheres[b][i], blend / 4));

  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const u = (i + 0.5 - size / 2) / R, v = (size / 2 - j - 0.5) / R, rr = u * u + v * v;
      if (rr > 1.06) continue;
      const o = (j * size + i) * 4;
      const z = Math.sqrt(Math.max(0, 1 - rr));
      const wrap = Math.max(0, (u * -0.42 + v * 0.68 + z * 0.6 + 0.35) / 1.35);
      const h = Math.max(0, u * -0.24 + v * 0.42 + z * 0.875);
      const spec = Math.pow(h, 26) * 0.2 + Math.pow(h, 120) * 0.12;
      const bounce = Math.max(0, -v) * (1 - z) * 0.2;
      const light = (0.2 + 0.92 * Math.pow(wrap, 1.25) + 0.1 * (0.5 + v * 0.5) + bounce) * k;
      for (let q = 0; q < 3; q++)
        d[o + q] = clamp(colour[q] * light + 255 * spec * k + (q ? 3 : 7) * (1 - wrap), 0, 255);
      d[o + 3] = clamp((1 - Math.sqrt(rr)) * R + 0.5, 0, 1) * 255;
    }
  x.putImageData(image, 0, 0);
  cache.set(key, c);
  return c;
}

let shadow: HTMLCanvasElement | undefined;
export function shadowSprite() {
  if (shadow) return shadow;
  const { c, x } = canvas(64);
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(38,26,14,1)");
  g.addColorStop(0.5, "rgba(38,26,14,.36)");
  g.addColorStop(1, "rgba(38,26,14,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return (shadow = c);
}
