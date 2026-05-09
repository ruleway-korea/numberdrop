import { Pressable, StyleSheet, Text } from "react-native";
import type { PressableProps, PressableStateCallbackType, StyleProp, TextStyle, ViewStyle } from "react-native";
import { theme } from "@/constants/theme";

type VaultButtonProps = Omit<PressableProps, "children"> & {
  label: string;
  compact?: boolean;
  textStyle?: StyleProp<TextStyle>;
};

export function VaultButton({
  label,
  accessibilityLabel,
  accessibilityRole,
  compact = false,
  style,
  textStyle,
  ...pressableProps
}: VaultButtonProps) {
  const getButtonStyle = (state: PressableStateCallbackType): StyleProp<ViewStyle> => [
    styles.button,
    compact ? styles.buttonCompact : null,
    state.pressed ? styles.buttonPressed : null,
    typeof style === "function" ? style(state) : style,
  ];

  return (
    <Pressable
      {...pressableProps}
      accessibilityRole={accessibilityRole ?? "button"}
      accessibilityLabel={accessibilityLabel ?? label}
      style={getButtonStyle}
    >
      <Text style={[styles.label, compact ? styles.labelCompact : null, textStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    minWidth: 148,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.accentSoft,
    backgroundColor: theme.colors.accent,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    shadowColor: theme.colors.accentStrong,
    shadowOpacity: 0.34,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  buttonCompact: {
    minHeight: 38,
    minWidth: 108,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
  buttonPressed: {
    opacity: 0.82,
    transform: [{ translateY: 1 }],
  },
  label: {
    color: theme.colors.textOnAccent,
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  labelCompact: {
    fontSize: 12,
    letterSpacing: 0.55,
  },
});
