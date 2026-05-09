import { StyleSheet, Text, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { theme } from "@/constants/theme";

type VaultStatProps = {
  label: string;
  value: number | string;
  tone?: "neutral" | "hot" | "cool";
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function VaultStat({ label, value, tone = "neutral", compact = false, style }: VaultStatProps) {
  return (
    <View style={[styles.stat, toneStyles[tone], compact ? styles.statCompact : null, style]}>
      <Text style={[styles.label, compact ? styles.labelCompact : null]}>{label}</Text>
      <Text style={[styles.value, toneValueStyles[tone], compact ? styles.valueCompact : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: {
    minHeight: 62,
    justifyContent: "center",
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.18)",
    backgroundColor: theme.colors.panelMuted,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  statCompact: {
    minHeight: 44,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    gap: 2,
  },
  label: {
    color: theme.colors.textMuted,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  labelCompact: {
    fontSize: 8,
    letterSpacing: 0.9,
  },
  value: {
    color: theme.colors.textPrimary,
    fontSize: 24,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  valueCompact: {
    fontSize: 17,
  },
  neutral: {},
  hot: {
    borderColor: "rgba(255, 159, 46, 0.42)",
    backgroundColor: "rgba(255, 159, 46, 0.12)",
  },
  cool: {
    borderColor: "rgba(78, 230, 255, 0.34)",
    backgroundColor: "rgba(78, 230, 255, 0.1)",
  },
  valueNeutral: {},
  valueHot: {
    color: theme.colors.accentStrong,
  },
  valueCool: {
    color: theme.colors.accentCool,
  },
});

const toneStyles = {
  neutral: styles.neutral,
  hot: styles.hot,
  cool: styles.cool,
} as const;

const toneValueStyles = {
  neutral: styles.valueNeutral,
  hot: styles.valueHot,
  cool: styles.valueCool,
} as const;
