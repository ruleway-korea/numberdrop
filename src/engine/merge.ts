import { BOARD_COLUMNS, BOARD_ROWS } from "@/engine/constants";
import { cloneBoard } from "@/engine/board";
import type { Board, EffectEvent, TileValue } from "@/engine/types";

export type MergeRound = {
  mergedValues: TileValue[];
  effects: EffectEvent[];
};

export type MergeResolution = {
  board: Board;
  comboLevel: number;
  mergedValues: TileValue[];
  effects: EffectEvent[];
  rounds: MergeRound[];
};

export function resolveMerges(board: Board): MergeResolution {
  let nextBoard = cloneBoard(board);
  const mergedValues: TileValue[] = [];
  const effects: EffectEvent[] = [];
  const rounds: MergeRound[] = [];

  while (true) {
    const roundCandidates: Array<{ row: number; column: number; value: TileValue }> = [];

    for (let column = 0; column < BOARD_COLUMNS; column += 1) {
      for (let row = BOARD_ROWS - 1; row > 0; ) {
        const lowerValue = nextBoard[row][column];
        const upperValue = nextBoard[row - 1][column];

        if (lowerValue !== null && upperValue !== null && lowerValue === upperValue) {
          roundCandidates.push({
            row,
            column,
            value: lowerValue * 2,
          });
          row -= 2;
          continue;
        }

        row -= 1;
      }
    }

    if (roundCandidates.length === 0) {
      break;
    }

    const roundBoard = cloneBoard(nextBoard);
    const roundMergedValues: TileValue[] = [];
    const roundEffects: EffectEvent[] = [];

    for (const candidate of roundCandidates) {
      roundBoard[candidate.row][candidate.column] = candidate.value;
      roundBoard[candidate.row - 1][candidate.column] = null;
      roundMergedValues.push(candidate.value);

      const effect: EffectEvent = {
        type: "merge",
        row: candidate.row,
        column: candidate.column,
        value: candidate.value,
      };

      roundEffects.push(effect);
      mergedValues.push(candidate.value);
      effects.push(effect);
    }

    rounds.push({
      mergedValues: roundMergedValues,
      effects: roundEffects,
    });
    nextBoard = roundBoard;
  }

  return {
    board: nextBoard,
    comboLevel: rounds.length,
    mergedValues,
    effects,
    rounds,
  };
}
