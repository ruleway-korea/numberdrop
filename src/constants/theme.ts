export const theme = {
  colors: {
    background: "#faf8ef",
    panel: "#bbada0",
    panelMuted: "#cdc1b4",
    textPrimary: "#3c3a32",
    textSecondary: "#776e65",
    textOnAccent: "#f9f6f2",
    emptyTile: "#d6cdc4",
    ghost: "#8f7a66",
    border: "#a39184",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 18,
    pill: 999,
  },
} as const;

export type Theme = typeof theme;
