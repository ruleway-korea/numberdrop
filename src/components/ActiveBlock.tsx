import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

type ActiveBlockProps = {
  currentBlock: number | null;
  nextQueue: number[];
  selectedColumn: number;
  selectedColumnLabel: string;
  onDrop: (column: number) => void;
};

export function ActiveBlock({
  selectedColumn,
  selectedColumnLabel,
  onDrop,
}: ActiveBlockProps) {
  return (
    <View style={styles.container}>
      <View style={styles.aimPanel}>
        <Text style={styles.aimLabel}>Selected</Text>
        <Text style={styles.aimValue}>{selectedColumnLabel}</Text>
        <Text style={styles.alertText}>Glowing cell shows landing spot</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Drop"
        onPress={() => onDrop(selectedColumn)}
        style={styles.dropButton}
      >
        <Text style={styles.dropButtonText}>Drop</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(13, 12, 13, 0.88)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    shadowColor: theme.colors.shadow,
    shadowOpacity: 0.28,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 12,
  },
  aimPanel: {
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 2,
  },
  aimLabel: {
    color: theme.colors.accentSoft,
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  aimValue: {
    color: theme.colors.textPrimary,
    fontSize: 20,
    fontWeight: "900",
  },
  dropButton: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.pill,
    minWidth: 132,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xl,
    shadowColor: theme.colors.accentStrong,
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 8,
  },
  dropButtonText: {
    color: theme.colors.textOnAccent,
    fontSize: 20,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  alertText: {
    color: theme.colors.danger,
    fontSize: 10,
    fontWeight: "800",
  },
});
