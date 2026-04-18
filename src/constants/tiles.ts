export const tileColors = {
  2: { background: "#eee4da", text: "#776e65" },
  4: { background: "#ede0c8", text: "#776e65" },
  8: { background: "#f2b179", text: "#f9f6f2" },
  16: { background: "#f59563", text: "#f9f6f2" },
  32: { background: "#f67c5f", text: "#f9f6f2" },
  64: { background: "#f65e3b", text: "#f9f6f2" },
} as const;

export function getTilePalette(value: number | null) {
  if (value === null) {
    return null;
  }

  return tileColors[value as keyof typeof tileColors] ?? {
    background: "#edcf72",
    text: "#f9f6f2",
  };
}
