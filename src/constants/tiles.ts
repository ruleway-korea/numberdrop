export const tileColors = {
  2: { background: "#ffd68f", text: "#2b1709" },
  4: { background: "#ffb57f", text: "#fff6ed" },
  8: { background: "#f0c96d", text: "#2c1808" },
  16: { background: "#d8b18b", text: "#281d15" },
  32: { background: "#e37f58", text: "#fff8f2" },
  64: { background: "#c95835", text: "#fff8f2" },
} as const;

export function getTilePalette(value: number | null) {
  if (value === null) {
    return null;
  }

  return tileColors[value as keyof typeof tileColors] ?? {
    background: "#ffe0a6",
    text: "#2d1708",
  };
}
