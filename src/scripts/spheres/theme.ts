// Reads the canvas colours from styles/tokens.css.
export type RGB = [number, number, number];
export type Palette = { key: string; dark: boolean; spheres: RGB[] };

// The build may rewrite colours (rgb() to #hex), so let the browser parse them:
// a canvas always gives back #rrggbb.
const parser = document.createElement("canvas").getContext("2d")!;
function parse(colour: string): RGB {
  parser.fillStyle = colour;
  const n = parseInt(String(parser.fillStyle).slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

export function readPalette(): Palette {
  const root = document.documentElement;
  const css = getComputedStyle(root);
  const spheres = ["seam", "main", "link"].map((name) => parse(css.getPropertyValue(`--sphere-${name}`).trim()));
  return { key: spheres.join("|"), dark: root.dataset.theme === "dark", spheres };
}
