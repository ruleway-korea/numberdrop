import { cloneBoard } from "@/engine/board";
import { BOARD_COLUMNS } from "@/engine/constants";
import { resolveDropRow } from "@/engine/drop";
import { resolveMerges } from "@/engine/merge";
import { getScoreForMerge } from "@/engine/score";
import { pickSpawnValue } from "@/engine/spawn";
import type { TurnInput, TurnResult } from "@/engine/types";

export function runTurn(input: TurnInput): TurnResult {
  if (!Array.isArray(input.nextQueue) || input.nextQueue.length === 0) {
    throw new Error("runTurn requires a non-empty nextQueue");
  }

  if (!Number.isInteger(input.column) || input.column < 0 || input.column >= BOARD_COLUMNS) {
    throw new RangeError(`runTurn column must be between 0 and ${BOARD_COLUMNS - 1}`);
  }

  const nextBoard = cloneBoard(input.board);
  const dropRow = resolveDropRow(nextBoard, input.column);

  if (dropRow === null) {
    const hasLegalMove = Array.from(
      { length: BOARD_COLUMNS },
      (_, column) => resolveDropRow(nextBoard, column) !== null,
    ).some(Boolean);

    return {
      board: nextBoard,
      scoreDelta: 0,
      comboLevel: 0,
      currentBlock: input.currentBlock,
      nextQueue: input.nextQueue,
      effects: [],
      invalidMove: true,
      gameOver: !hasLegalMove,
    };
  }

  nextBoard[dropRow][input.column] = input.currentBlock;

  const mergeResult = resolveMerges(nextBoard);
  const comboLevel = mergeResult.comboLevel;
  const scoreComboLevel = Math.max(1, comboLevel);
  const scoreDelta = mergeResult.mergedValues.reduce(
    (total, value) => total + getScoreForMerge(value, scoreComboLevel),
    0,
  );
  const [nextCurrentBlock, ...remainingQueue] = input.nextQueue;
  const replenishedQueue = [...remainingQueue, pickSpawnValue(input.random)] as unknown as TurnResult["nextQueue"];

  return {
    board: mergeResult.board,
    scoreDelta,
    comboLevel,
    currentBlock: nextCurrentBlock,
    nextQueue: replenishedQueue,
    effects: mergeResult.effects,
    invalidMove: false,
    gameOver: false,
  };
}
