import { brand } from "@/constants/brand";

export const theme = {
  colors: {
    background: brand.colors.obsidian,
    backgroundAlt: brand.colors.vaultBlack,
    backgroundGlow: brand.colors.amber,
    panel: brand.colors.bronzePanel,
    panelMuted: brand.colors.bronzePanelSoft,
    panelStrong: "rgba(75, 43, 22, 0.92)",
    textPrimary: brand.colors.cream,
    textSecondary: brand.colors.goldSoft,
    textMuted: brand.colors.mutedCream,
    textOnAccent: "#1a0f06",
    accent: brand.colors.gold,
    accentStrong: brand.colors.amber,
    accentSoft: brand.colors.goldSoft,
    accentCool: brand.colors.cyan,
    emptyTile: "rgba(255, 214, 129, 0.055)",
    ghost: brand.colors.cyan,
    border: "rgba(255, 214, 129, 0.22)",
    shadow: brand.colors.obsidian,
    success: brand.colors.success,
    danger: brand.colors.danger,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 18,
    xl: 28,
    pill: 999,
  },
} as const;

export type Theme = typeof theme;
