// Reads the canvas colours from styles/tokens.css.
export type RGB = [number, number, number];
export type Palette = { key: string; dark: boolean; spheres: RGB[] };

export function readPalette(): Palette {
  const root = document.documentElement;
  const css = getComputedStyle(root);
  const spheres = ["seam", "main", "link"].map((name) => {
    const [r = 0, g = 0, b = 0] = (css.getPropertyValue(`--sphere-${name}`).match(/[\d.]+/g) ?? []).map(Number);
    return [r, g, b] as RGB;
  });
  return { key: spheres.join("|"), dark: root.dataset.theme === "dark", spheres };
}
