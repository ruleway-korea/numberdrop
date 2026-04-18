import { StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";
import { getTilePalette } from "@/constants/tiles";

type ActiveBlockProps = {
  currentBlock: number | null;
  nextQueue: number[];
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

export function ActiveBlock({ currentBlock, nextQueue }: ActiveBlockProps) {
  return (
    <View style={styles.container}>
      <TileChip label="Active" value={currentBlock} />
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
    alignItems: "center",
    gap: theme.spacing.lg,
    padding: theme.spacing.md,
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
});
