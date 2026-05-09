export const tileColors = {
  2: { background: "#fff1bf", text: "#231600" },
  4: { background: "#f8d884", text: "#241400" },
  8: { background: "#e9b75b", text: "#211100" },
  16: { background: "#d99537", text: "#fff8e8" },
  32: { background: "#f08a2b", text: "#fff7ec" },
  64: { background: "#ff6f2d", text: "#fff8f1" },
  128: { background: "#ff9f3f", text: "#251000" },
  256: { background: "#ffd26b", text: "#221500" },
  512: { background: "#5beaff", text: "#00161c" },
  1024: { background: "#9ff8ff", text: "#001217" },
  2048: { background: "#e9fdff", text: "#04161b" },
  4096: { background: "#ffffff", text: "#061114" },
} as const;

export function getTilePalette(value: number | null) {
  if (value === null) {
    return null;
  }

  return tileColors[value as keyof typeof tileColors] ?? {
    background: "#fff7df",
    text: "#1f1300",
  };
}
