import { cloneBoard } from "@/engine/board";
import { resolveDropRow } from "@/engine/drop";
import { resolveMerges } from "@/engine/merge";
import { getScoreForMerge } from "@/engine/score";
import { pickSpawnValue } from "@/engine/spawn";
import type { TurnInput, TurnResult } from "@/engine/types";

export function runTurn(input: TurnInput): TurnResult {
  if (!Array.isArray(input.nextQueue) || input.nextQueue.length === 0) {
    throw new Error("runTurn requires a non-empty nextQueue");
  }

  const nextBoard = cloneBoard(input.board);
  const dropRow = resolveDropRow(nextBoard, input.column);

  if (dropRow === null) {
    return {
      board: nextBoard,
      scoreDelta: 0,
      comboLevel: 0,
      currentBlock: input.currentBlock,
      nextQueue: input.nextQueue,
      effects: [],
      gameOver: true,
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
    gameOver: false,
  };
}
