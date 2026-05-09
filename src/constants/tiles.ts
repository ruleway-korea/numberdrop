export const tileColors = {
  2: { background: "#d7f7ff", text: "#051216" },
  4: { background: "#9deeff", text: "#03131a" },
  8: { background: "#72ffcd", text: "#031811" },
  16: { background: "#a8ff6f", text: "#101900" },
  32: { background: "#ffe66d", text: "#1e1600" },
  64: { background: "#ffb84d", text: "#241000" },
  128: { background: "#ff7a2f", text: "#fff8f2" },
  256: { background: "#ff4f6d", text: "#fff8fb" },
  512: { background: "#b76dff", text: "#ffffff" },
  1024: { background: "#7c5cff", text: "#ffffff" },
  2048: { background: "#53e2ff", text: "#00131a" },
  4096: { background: "#ffffff", text: "#061820" },
} as const;

export function getTilePalette(value: number | null) {
  if (value === null) {
    return null;
  }

  return tileColors[value as keyof typeof tileColors] ?? {
    background: "#f4fbff",
    text: "#071923",
  };
}
