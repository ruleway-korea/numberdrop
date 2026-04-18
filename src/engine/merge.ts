import { BOARD_COLUMNS, BOARD_ROWS } from "@/engine/constants";
import { cloneBoard } from "@/engine/board";
import type { Board, EffectEvent, TileValue } from "@/engine/types";

export type MergeResolution = {
  board: Board;
  comboLevel: number;
  mergedValues: TileValue[];
  effects: EffectEvent[];
};

export function resolveMerges(board: Board): MergeResolution {
  const nextBoard = cloneBoard(board);
  const mergedValues: TileValue[] = [];
  const effects: EffectEvent[] = [];

  for (let column = 0; column < BOARD_COLUMNS; column += 1) {
    for (let row = BOARD_ROWS - 1; row > 0; row -= 1) {
      const lowerValue = nextBoard[row][column];
      const upperValue = nextBoard[row - 1][column];

      if (lowerValue === null || upperValue === null || lowerValue !== upperValue) {
        continue;
      }

      const mergedValue = lowerValue * 2;
      nextBoard[row][column] = mergedValue;
      nextBoard[row - 1][column] = null;
      mergedValues.push(mergedValue);
      effects.push({
        type: "merge",
        row,
        column,
        value: mergedValue,
      });
    }
  }

  return {
    board: nextBoard,
    comboLevel: mergedValues.length > 0 ? 1 : 0,
    mergedValues,
    effects,
  };
}
