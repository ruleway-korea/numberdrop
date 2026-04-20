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
      <View style={styles.boardTop}>
        <Text style={styles.boardTitle}>Arena Board</Text>
        <View style={styles.comboBadge}>
          <Text style={styles.comboText}>Chain x3 ready</Text>
        </View>
      </View>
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
                    palette ? { backgroundColor: palette.background } : styles.emptyCell,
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
      <View style={styles.footerHints}>
        <Text style={styles.hint}>Tap to aim</Text>
        <Text style={styles.hint}>Hold to fast drop</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: theme.spacing.sm,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: "rgba(255, 209, 153, 0.14)",
    backgroundColor: "rgba(61, 44, 35, 0.92)",
    padding: theme.spacing.lg,
    shadowColor: theme.colors.shadow,
    shadowOpacity: 0.32,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 30,
    elevation: 12,
  },
  boardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.xs,
  },
  boardTitle: {
    color: theme.colors.accentSoft,
    fontSize: 15,
    fontWeight: "900",
  },
  comboBadge: {
    borderRadius: theme.radius.pill,
    backgroundColor: "rgba(255, 188, 99, 0.14)",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  comboText: {
    color: theme.colors.accentSoft,
    fontSize: 12,
    fontWeight: "800",
  },
  columnLabels: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  columnLabelButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingVertical: theme.spacing.xs,
  },
  columnLabelText: {
    color: theme.colors.accentSoft,
    fontSize: 12,
    fontWeight: "800",
  },
  board: {
    backgroundColor: "rgba(17, 15, 16, 0.8)",
    borderRadius: theme.radius.xl,
    padding: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  columnHitAreas: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  columnHitArea: {
    flex: 1,
    alignItems: "center",
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    backgroundColor: "rgba(255,255,255,0.06)",
    paddingVertical: theme.spacing.sm,
  },
  selectedColumnHitArea: {
    borderColor: theme.colors.ghost,
    backgroundColor: "rgba(255, 188, 99, 0.15)",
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
    borderRadius: theme.radius.lg,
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
    fontSize: 20,
    fontWeight: "900",
  },
  emptyCellText: {
    color: "transparent",
  },
  footerHints: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: theme.spacing.xs,
  },
  hint: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    textAlign: "center",
    fontWeight: "700",
  },
});
