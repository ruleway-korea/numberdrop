import { useCallback, useMemo, useRef, useState } from "react";
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import { BOARD_COLUMNS, BOARD_ROWS } from "@/engine/constants";
import { resolveDropRow } from "@/engine/drop";
import { theme } from "@/constants/theme";
import { getTilePalette } from "@/constants/tiles";
import { useGameStore } from "@/store/gameStore";

type BoardProps = {
  ghostColumn: number;
  ghostRow: number | null;
  ghostLabel: string;
  compact?: boolean;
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
  compact = false,
  onSelectColumn,
  onCommitColumn,
}: BoardProps) {
  const board = useGameStore((state) => state.board);
  const phase = useGameStore((state) => state.phase);
  const currentBlock = useGameStore((state) => state.currentBlock);
  const columnScores = useGameStore((state) => state.columnScores);
  const remainingMs = useGameStore((state) => state.remainingMs);
  const timeBonusMultiplier = useGameStore((state) => state.timeBonusMultiplier);
  const lastDrop = useGameStore((state) => state.lastDrop);
  const [dropFx, setDropFx] = useState<{ row: number; column: number; value: number } | null>(null);
  const [boardLayout, setBoardLayout] = useState<{ width: number; height: number; pageX: number } | null>(null);
  const [wrapperLayout, setWrapperLayout] = useState<{ width: number; height: number } | null>(null);
  const boardRef = useRef<View>(null);
  const dropProgress = useRef(new Animated.Value(0)).current;
  const isDroppingRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const boardTouchStartRef = useRef<{ pageX: number; pageY: number } | null>(null);

  const boardPadding = theme.spacing.xs;
  const boardGap = theme.spacing.xs;
  const cellWidth = boardLayout
    ? (boardLayout.width - boardPadding * 2 - boardGap * (BOARD_COLUMNS - 1)) / BOARD_COLUMNS
    : 0;
  const cellHeight = boardLayout
    ? (boardLayout.height - boardPadding * 2 - boardGap * (BOARD_ROWS - 1)) / BOARD_ROWS
    : 0;
  const dropFxLeft = dropFx ? boardPadding + dropFx.column * (cellWidth + boardGap) : 0;
  const dropFxTop = dropFx ? boardPadding + dropFx.row * (cellHeight + boardGap) : 0;
  const remainingSeconds = Math.ceil(remainingMs / 1_000);
  const wrapperPadding = compact ? 6 : theme.spacing.sm;
  const columnHeaderHeight = compact ? 24 : 30;
  const scoreRowHeight = compact ? 18 : 20;
  const boardTopHeight = compact ? 22 : 24;
  const fixedChromeHeight = wrapperPadding * 2 + boardTopHeight + columnHeaderHeight + scoreRowHeight + theme.spacing.xs * 3;
  const availableBoardWidth = wrapperLayout ? Math.max(0, wrapperLayout.width - wrapperPadding * 2) : 0;
  const availableBoardHeight = wrapperLayout ? Math.max(0, wrapperLayout.height - fixedChromeHeight) : 0;
  const fittedBoardWidth =
    availableBoardWidth > 0 && availableBoardHeight > 0
      ? Math.min(availableBoardWidth, availableBoardHeight * (BOARD_COLUMNS / BOARD_ROWS))
      : 0;
  const fittedBoardHeight = fittedBoardWidth > 0 ? fittedBoardWidth * (BOARD_ROWS / BOARD_COLUMNS) : 0;
  const boardRailStyle = fittedBoardWidth > 0 ? { width: fittedBoardWidth, alignSelf: "center" as const } : null;

  const triggerDrop = useCallback(
    (column: number) => {
      if (phase !== "aiming" || isDroppingRef.current || currentBlock === null) {
        return;
      }

      const row = resolveDropRow(board, column);

      if (row === null) {
        onCommitColumn(column);
        return;
      }

      isDroppingRef.current = true;
      dropProgress.setValue(0);
      setDropFx({ row, column, value: currentBlock });

      Animated.timing(dropProgress, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }).start(() => {
        setDropFx(null);
        onCommitColumn(column);
        isDroppingRef.current = false;
      });
    },
    [board, currentBlock, dropProgress, onCommitColumn, phase],
  );

  const selectedDropPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 18) {
            triggerDrop(ghostColumn);
          }
        },
      }),
    [ghostColumn, triggerDrop],
  );

  const resolveColumnFromPageX = (pageX: number) => {
    if (!boardLayout) {
      return ghostColumn;
    }

    const innerX = pageX - boardLayout.pageX - boardPadding;
    const columnWidthWithGap = cellWidth + boardGap;
    const column = Math.floor(innerX / columnWidthWithGap);

    return Math.max(0, Math.min(BOARD_COLUMNS - 1, column));
  };

  return (
    <View
      style={[styles.wrapper, compact ? styles.wrapperCompact : null]}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setWrapperLayout({ width, height });
      }}
    >
      <View style={[styles.boardTop, compact ? styles.boardTopCompact : null]}>
        <Text style={[styles.boardTitle, compact ? styles.boardTitleCompact : null]}>Reactor Grid</Text>
        <View style={styles.boardMeta}>
          {compact ? null : <Text style={styles.boardHint}>Swipe down to launch</Text>}
          <View style={[styles.timerPill, compact ? styles.timerPillCompact : null, timeBonusMultiplier >= 3 ? styles.timerDanger : timeBonusMultiplier >= 2 ? styles.timerWarning : null]}>
            <Text style={styles.timerLabel}>Time</Text>
            <Text style={styles.timerValue}>{remainingSeconds}</Text>
            {timeBonusMultiplier > 1 ? <Text style={styles.timerBonus}>{`x${timeBonusMultiplier}`}</Text> : null}
          </View>
        </View>
      </View>
      <View style={[styles.columnLabels, boardRailStyle]}>
        {Array.from({ length: BOARD_COLUMNS }, (_, column) => {
          const isSelected = column === ghostColumn;

          return (
            <Pressable
              key={`header-${column}`}
              accessibilityLabel={isSelected ? "Drop" : `Column ${column + 1} hit area`}
              accessibilityHint={isSelected ? `Drop into column ${column + 1}.` : `Tap column ${column + 1} to aim.`}
              accessibilityRole="button"
              onPress={() => (isSelected ? triggerDrop(column) : onSelectColumn(column))}
              onLongPress={() => triggerDrop(column)}
              onTouchStart={(event) => {
                if (isSelected) {
                  touchStartYRef.current = event.nativeEvent.pageY;
                }
              }}
              onTouchEnd={(event) => {
                if (!isSelected || touchStartYRef.current === null) {
                  return;
                }

                const deltaY = event.nativeEvent.pageY - touchStartYRef.current;
                touchStartYRef.current = null;

                if (deltaY > 18) {
                  triggerDrop(column);
                }
              }}
              {...(isSelected ? selectedDropPanResponder.panHandlers : {})}
              style={[styles.columnLabelButton, compact ? styles.columnLabelButtonCompact : null, isSelected ? styles.selectedColumnLabelButton : null]}
            >
              <View style={[styles.launchDot, isSelected ? styles.launchDotSelected : null]} />
              {isSelected ? (
                <Text style={styles.dropLabelText}>{currentBlock ?? "v"}</Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      <View
        ref={boardRef}
        style={[
          styles.board,
          compact ? styles.boardCompact : null,
          fittedBoardWidth > 0 && fittedBoardHeight > 0
            ? { width: fittedBoardWidth, height: fittedBoardHeight }
            : null,
        ]}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;

          boardRef.current?.measure((_x, _y, _width, _height, pageX) => {
            setBoardLayout({
              width,
              height,
              pageX,
            });
          });
        }}
        onTouchStart={(event) => {
          boardTouchStartRef.current = {
            pageX: event.nativeEvent.pageX,
            pageY: event.nativeEvent.pageY,
          };
        }}
        onTouchEnd={(event) => {
          const start = boardTouchStartRef.current;
          boardTouchStartRef.current = null;

          if (!start) {
            return;
          }

          const deltaY = event.nativeEvent.pageY - start.pageY;
          const deltaX = event.nativeEvent.pageX - start.pageX;

          if (deltaY > 24 && Math.abs(deltaY) > Math.abs(deltaX)) {
            const column = resolveColumnFromPageX(start.pageX);
            onSelectColumn(column);
            triggerDrop(column);
          }
        }}
      >
        {board.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.row}>
            {row.map((value, columnIndex) => {
              const palette = getTilePalette(value);
              const isSelectedColumn = columnIndex === ghostColumn;
              const isLastDrop = lastDrop?.row === rowIndex && lastDrop.column === columnIndex;

              return (
                <Pressable
                  key={`cell-${rowIndex}-${columnIndex}`}
                  accessibilityRole="button"
                  onPress={() => onSelectColumn(columnIndex)}
                  onLongPress={() => triggerDrop(columnIndex)}
                  style={[
                    styles.cell,
                    palette ? { backgroundColor: palette.background } : styles.emptyCell,
                    isSelectedColumn && value === null ? styles.selectedColumnCell : null,
                    isLastDrop ? styles.lastDropCell : null,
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
        {dropFx && boardLayout ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.dropFxTile,
              {
                left: dropFxLeft,
                top: dropFxTop,
                width: cellWidth,
                height: cellHeight,
                backgroundColor: getTilePalette(dropFx.value)?.background,
                opacity: dropProgress.interpolate({
                  inputRange: [0, 0.12, 1],
                  outputRange: [0, 1, 1],
                }),
                transform: [
                  {
                    translateY: dropProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-dropFxTop - cellHeight - boardGap, 0],
                    }),
                  },
                  {
                    scale: dropProgress.interpolate({
                      inputRange: [0, 0.75, 1],
                      outputRange: [0.94, 1.03, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={[styles.cellText, { color: getTilePalette(dropFx.value)?.text }]}>{dropFx.value}</Text>
          </Animated.View>
        ) : null}
      </View>
      <View style={[styles.columnScoreRow, boardRailStyle]}>
        {columnScores.map((score, column) => (
          <View key={`score-${column}`} style={[styles.scorePreviewCell, compact ? styles.scorePreviewCellCompact : null, column === ghostColumn ? styles.scorePreviewCellSelected : null]}>
            <Text style={[styles.scorePreview, (score ?? 0) > 0 ? styles.scorePreviewHot : null]}>
              {score}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    minHeight: 0,
    gap: theme.spacing.xs,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(219, 166, 80, 0.42)",
    backgroundColor: "rgba(42, 27, 14, 0.94)",
    padding: theme.spacing.sm,
    shadowColor: "#000000",
    shadowOpacity: 0.42,
    shadowOffset: { width: 0, height: 14 },
    shadowRadius: 26,
    elevation: 12,
  },
  wrapperCompact: {
    borderRadius: 18,
    padding: 6,
  },
  boardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 0,
  },
  boardTopCompact: {
    minHeight: 22,
  },
  boardTitle: {
    color: theme.colors.accentSoft,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  boardTitleCompact: {
    fontSize: 11,
  },
  boardHint: {
    color: theme.colors.accentCool,
    fontSize: 9,
    fontWeight: "800",
    flexShrink: 1,
    textAlign: "right",
  },
  boardMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: theme.spacing.xs,
    flexShrink: 1,
  },
  timerPill: {
    minHeight: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "rgba(246, 217, 143, 0.42)",
    backgroundColor: "rgba(12, 9, 7, 0.68)",
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 1,
  },
  timerPillCompact: {
    minHeight: 20,
  },
  timerWarning: {
    borderColor: "rgba(255, 209, 102, 0.75)",
    backgroundColor: "rgba(255, 209, 102, 0.16)",
  },
  timerDanger: {
    borderColor: "rgba(255, 106, 61, 0.85)",
    backgroundColor: "rgba(255, 106, 61, 0.18)",
  },
  timerLabel: {
    color: theme.colors.accentSoft,
    fontSize: 8,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  timerValue: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    lineHeight: 15,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  timerBonus: {
    color: theme.colors.success,
    fontSize: 9,
    fontWeight: "900",
  },
  columnLabels: {
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  columnScoreRow: {
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  columnLabelButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(127, 231, 255, 0.12)",
    backgroundColor: "rgba(127, 231, 255, 0.055)",
    minHeight: 30,
    paddingVertical: 2,
  },
  columnLabelButtonCompact: {
    minHeight: 24,
    borderRadius: 10,
  },
  selectedColumnLabelButton: {
    borderColor: "rgba(114, 255, 205, 0.86)",
    backgroundColor: "rgba(114, 255, 205, 0.18)",
  },
  dropLabelText: {
    position: "absolute",
    color: theme.colors.textPrimary,
    fontSize: 13,
    lineHeight: 15,
    fontWeight: "900",
    letterSpacing: 0,
    fontVariant: ["tabular-nums"],
  },
  launchDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "rgba(127, 231, 255, 0.26)",
  },
  launchDotSelected: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "rgba(242, 251, 255, 0.85)",
    backgroundColor: theme.colors.accentStrong,
  },
  scorePreview: {
    color: theme.colors.textMuted,
    fontSize: 10,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  scorePreviewCell: {
    flex: 1,
    minHeight: 20,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(127, 231, 255, 0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  scorePreviewCellCompact: {
    minHeight: 18,
    borderRadius: 8,
  },
  scorePreviewCellSelected: {
    borderColor: "rgba(114, 255, 205, 0.34)",
    backgroundColor: "rgba(114, 255, 205, 0.1)",
  },
  scorePreviewHot: {
    color: theme.colors.success,
  },
  board: {
    position: "relative",
    width: "100%",
    aspectRatio: BOARD_COLUMNS / BOARD_ROWS,
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "rgba(126, 239, 255, 0.5)",
    backgroundColor: "rgba(1, 5, 8, 0.94)",
    borderRadius: 20,
    padding: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  boardCompact: {
    borderRadius: 16,
  },
  row: {
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  cell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(246, 217, 143, 0.12)",
    minHeight: 0,
    overflow: "hidden",
  },
  emptyCell: {
    backgroundColor: theme.colors.emptyTile,
  },
  selectedColumnCell: {
    borderColor: "rgba(126, 239, 255, 0.68)",
    backgroundColor: "rgba(39, 184, 214, 0.2)",
  },
  lastDropCell: {
    borderColor: "#ffb44d",
    borderWidth: 2,
  },
  dropFxTile: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    zIndex: 2,
    borderWidth: 1,
    borderColor: "rgba(126, 239, 255, 0.86)",
    shadowColor: "#f6d98f",
    shadowOpacity: 0.68,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 14,
    elevation: 14,
  },
  cellText: {
    fontSize: 18,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  emptyCellText: {
    color: "transparent",
  },
});
