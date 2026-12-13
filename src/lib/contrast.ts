// WCAG 2.x contrast helpers (relative luminance), used to prove text-over-photo colours are safe.
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Colour of `top` at `alpha` over `bottom`, as #RRGGBB. */
export const composite = (top: string, alpha: number, bottom: string) => {
  const t = channels(top);
  const b = channels(bottom);
  return (
    "#" +
    t
      .map((c, i) => Math.round(c * alpha + b[i] * (1 - alpha)))
      .map((c) => c.toString(16).padStart(2, "0").toUpperCase())
      .join("")
  );
};
