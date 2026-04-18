import { Pressable, StyleSheet, Text, View } from "react-native";
import { BOARD_COLUMNS } from "@/engine/constants";
import { theme } from "@/constants/theme";
import { getTilePalette } from "@/constants/tiles";
import { useGameStore } from "@/store/gameStore";

type BoardProps = {
  ghostColumn: number;
  ghostRow: number | null;
  ghostLabel: string;
  onSelectColumn: (column: number) => void;
  onCommitColumn: (column: number) => void;
};

function shouldShowGhost(
  rowIndex: number,
  columnIndex: number,
  ghostColumn: number,
  ghostRow: number | null,
) {
  return ghostRow !== null && rowIndex === ghostRow && columnIndex === ghostColumn;
}

export function Board({
  ghostColumn,
  ghostRow,
  ghostLabel,
  onSelectColumn,
  onCommitColumn,
}: BoardProps) {
  const board = useGameStore((state) => state.board);

  return (
    <View style={styles.wrapper}>
      <View style={styles.columnLabels}>
        {Array.from({ length: BOARD_COLUMNS }, (_, column) => (
          <Pressable
            key={`header-${column}`}
            accessibilityRole="button"
            onPress={() => onSelectColumn(column)}
            onLongPress={() => onCommitColumn(column)}
            style={styles.columnLabelButton}
          >
            <Text style={styles.columnLabelText}>{column + 1}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.columnHitAreas}>
        {Array.from({ length: BOARD_COLUMNS }, (_, column) => (
          <Pressable
            key={`hit-area-${column}`}
            accessibilityLabel={`Column ${column + 1} hit area`}
            accessibilityHint={`Tap column ${column + 1} to aim. Long press column ${column + 1} to drop.`}
            accessibilityRole="button"
            onPress={() => onSelectColumn(column)}
            onLongPress={() => onCommitColumn(column)}
            style={[
              styles.columnHitArea,
              column === ghostColumn ? styles.selectedColumnHitArea : null,
            ]}
          >
            <Text style={styles.columnHitAreaText}>{column}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.board}>
        {board.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.row}>
            {row.map((value, columnIndex) => {
              const palette = getTilePalette(value);
              const showGhost = shouldShowGhost(rowIndex, columnIndex, ghostColumn, ghostRow);

              return (
                <Pressable
                  key={`cell-${rowIndex}-${columnIndex}`}
                  accessibilityRole="button"
                  onPress={() => onSelectColumn(columnIndex)}
                  onLongPress={() => onCommitColumn(columnIndex)}
                  style={[
                    styles.cell,
                    palette
                      ? {
                          backgroundColor: palette.background,
                        }
                      : styles.emptyCell,
                    showGhost ? styles.ghostCell : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.cellText,
                      palette ? { color: palette.text } : styles.emptyCellText,
                    ]}
                  >
                    {value ?? ""}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <Text style={styles.hint}>Tap a column to aim. Long press a column to drop.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: theme.spacing.sm,
  },
  columnLabels: {
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  columnLabelButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.panelMuted,
    paddingVertical: theme.spacing.xs,
  },
  columnLabelText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
  },
  board: {
    backgroundColor: theme.colors.panel,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  columnHitAreas: {
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  columnHitArea: {
    flex: 1,
    alignItems: "center",
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.panelMuted,
    paddingVertical: theme.spacing.sm,
  },
  selectedColumnHitArea: {
    borderColor: theme.colors.ghost,
    backgroundColor: theme.colors.panelMuted,
  },
  columnHitAreaText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    opacity: 0,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.sm,
    minHeight: 44,
  },
  emptyCell: {
    backgroundColor: theme.colors.emptyTile,
  },
  ghostCell: {
    borderColor: theme.colors.ghost,
    borderWidth: 2,
  },
  cellText: {
    fontSize: 18,
    fontWeight: "800",
  },
  emptyCellText: {
    color: "transparent",
  },
  hint: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    textAlign: "center",
  },
});
