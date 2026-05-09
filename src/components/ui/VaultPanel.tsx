import type { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { theme } from "@/constants/theme";

type VaultPanelProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}>;

export function VaultPanel({ children, style, compact = false }: VaultPanelProps) {
  return <View style={[styles.panel, compact ? styles.panelCompact : null, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panel,
    padding: theme.spacing.lg,
    shadowColor: theme.colors.shadow,
    shadowOpacity: 0.46,
    shadowOffset: { width: 0, height: 14 },
    shadowRadius: 26,
    elevation: 16,
  },
  panelCompact: {
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    shadowOpacity: 0.38,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 10,
  },
});
