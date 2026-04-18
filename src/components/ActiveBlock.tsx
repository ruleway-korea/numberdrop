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
          palette
            ? {
                backgroundColor: palette.background,
              }
            : styles.emptyChip,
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
        <TileChip label="Active" value={currentBlock} />
        <View style={styles.aimSection}>
          <Text style={styles.aimLabel}>Aiming</Text>
          <Text style={styles.aimValue}>{selectedColumnLabel}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => onDrop(selectedColumn)}
            style={styles.dropButton}
          >
            <Text style={styles.dropButtonText}>Drop</Text>
          </Pressable>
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
    backgroundColor: theme.colors.panelMuted,
    borderRadius: theme.radius.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "stretch",
    gap: theme.spacing.lg,
    padding: theme.spacing.md,
  },
  activeSection: {
    gap: theme.spacing.md,
  },
  tileGroup: {
    gap: theme.spacing.xs,
    alignItems: "center",
  },
  groupLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  nextSection: {
    flex: 1,
    gap: theme.spacing.sm,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  nextLabel: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  nextQueue: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  tileChip: {
    minWidth: 56,
    minHeight: 56,
    borderRadius: theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  tileValue: {
    fontSize: 22,
    fontWeight: "800",
  },
  emptyChip: {
    backgroundColor: theme.colors.emptyTile,
  },
  emptyText: {
    color: theme.colors.textSecondary,
  },
  aimSection: {
    alignItems: "flex-start",
    gap: theme.spacing.xs,
  },
  aimLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  aimValue: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
  },
  dropButton: {
    backgroundColor: theme.colors.textPrimary,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  dropButtonText: {
    color: theme.colors.background,
    fontSize: 14,
    fontWeight: "800",
  },
});
