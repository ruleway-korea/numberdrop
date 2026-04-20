import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";
import { getTilePalette } from "@/constants/tiles";

type ActiveBlockProps = {
  currentBlock: number | null;
  nextQueue: number[];
  selectedColumn: number;
  selectedColumnLabel: string;
  onDrop: (column: number) => void;
};

function TileChip({ label, value }: { label?: string; value: number | null }) {
  const palette = getTilePalette(value);

  return (
    <View style={styles.tileGroup}>
      {label ? <Text style={styles.groupLabel}>{label}</Text> : null}
      <View
        style={[
          styles.tileChip,
          palette ? { backgroundColor: palette.background } : styles.emptyChip,
        ]}
      >
        <Text style={[styles.tileValue, palette ? { color: palette.text } : styles.emptyText]}>
          {value ?? "-"}
        </Text>
      </View>
    </View>
  );
}

export function ActiveBlock({
  currentBlock,
  nextQueue,
  selectedColumn,
  selectedColumnLabel,
  onDrop,
}: ActiveBlockProps) {
  return (
    <View style={styles.container}>
      <View style={styles.activeSection}>
        <TileChip label="Active Tile" value={currentBlock} />
      </View>
      <View style={styles.aimPanel}>
        <Text style={styles.aimLabel}>Aiming</Text>
        <Text style={styles.aimValue}>{selectedColumnLabel}</Text>
        <Text style={styles.aimCopy}>
          Set up a vertical merge now. Your next queue can bridge into a stronger chain if you keep the center lane open.
        </Text>
        <View style={styles.ctaRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => onDrop(selectedColumn)}
            style={styles.dropButton}
          >
            <Text style={styles.dropButtonText}>Drop</Text>
          </Pressable>
          <Text style={styles.alertText}>Board pressure rising</Text>
        </View>
      </View>
      <View style={styles.nextSection}>
        <Text style={styles.nextLabel}>Next</Text>
        <View style={styles.nextQueue}>
          {nextQueue.map((value, index) => (
            <TileChip key={`${value}-${index}`} value={value} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(41, 33, 31, 0.92)",
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: "rgba(255, 209, 153, 0.12)",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "stretch",
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    shadowColor: theme.colors.shadow,
    shadowOpacity: 0.28,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 28,
    elevation: 12,
  },
  activeSection: {
    width: 120,
    gap: theme.spacing.md,
  },
  tileGroup: {
    gap: theme.spacing.xs,
    alignItems: "center",
  },
  groupLabel: {
    color: theme.colors.accentSoft,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  nextSection: {
    width: "100%",
    gap: theme.spacing.sm,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  nextLabel: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: "800",
  },
  nextQueue: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  tileChip: {
    minWidth: 56,
    minHeight: 56,
    borderRadius: theme.radius.lg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    shadowColor: theme.colors.shadow,
    shadowOpacity: 0.22,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 6,
  },
  tileValue: {
    fontSize: 22,
    fontWeight: "900",
  },
  emptyChip: {
    backgroundColor: theme.colors.emptyTile,
  },
  emptyText: {
    color: theme.colors.textMuted,
  },
  aimPanel: {
    flex: 1,
    alignItems: "flex-start",
    gap: theme.spacing.xs,
  },
  aimLabel: {
    color: theme.colors.accentSoft,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  aimValue: {
    color: theme.colors.textPrimary,
    fontSize: 24,
    fontWeight: "900",
  },
  aimCopy: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: theme.spacing.xs,
    maxWidth: 230,
  },
  ctaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    marginTop: theme.spacing.sm,
  },
  dropButton: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    shadowColor: theme.colors.accentStrong,
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 8,
  },
  dropButtonText: {
    color: theme.colors.textOnAccent,
    fontSize: 18,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  alertText: {
    color: theme.colors.danger,
    fontSize: 12,
    fontWeight: "800",
  },
});
