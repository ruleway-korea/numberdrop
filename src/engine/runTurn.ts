import { cloneBoard } from "@/engine/board";
import { BOARD_COLUMNS, BOARD_ROWS, TIME_POWER_BONUS_MS } from "@/engine/constants";
import { resolveDropRow } from "@/engine/drop";
import { resolveMerges } from "@/engine/merge";
import { getComboMultiplier, getScoreForMerge } from "@/engine/score";
import { pickSpawnValue } from "@/engine/spawn";
import type { TurnInput, TurnResult } from "@/engine/types";

function compressColumn(board: ReturnType<typeof cloneBoard>, column: number) {
  const values = [];

  for (let row = BOARD_ROWS - 1; row >= 0; row -= 1) {
    const value = board[row][column];

    if (value !== null) {
      values.push(value);
    }

    board[row][column] = null;
  }

  values.forEach((value, index) => {
    board[BOARD_ROWS - 1 - index][column] = value;
  });
}

function applyPulsePower(board: ReturnType<typeof cloneBoard>, row: number, column: number, value: number) {
  const matchingNeighbors = [];

  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let columnOffset = -1; columnOffset <= 1; columnOffset += 1) {
      if (rowOffset === 0 && columnOffset === 0) {
        continue;
      }

      const neighborRow = row + rowOffset;
      const neighborColumn = column + columnOffset;

      if (
        neighborRow < 0 ||
        neighborRow >= BOARD_ROWS ||
        neighborColumn < 0 ||
        neighborColumn >= BOARD_COLUMNS ||
        board[neighborRow][neighborColumn] !== value
      ) {
        continue;
      }

      matchingNeighbors.push({ row: neighborRow, column: neighborColumn });
    }
  }

  if (matchingNeighbors.length === 0) {
    return null;
  }

  matchingNeighbors.forEach((neighbor) => {
    board[neighbor.row][neighbor.column] = null;
  });
  board[row][column] = value * 2;

  return {
    board: cloneBoard(board),
    mergedValue: value * 2,
    effect: {
      type: "merge" as const,
      row,
      column,
      value: value * 2,
    },
  };
}

export function runTurn(input: TurnInput): TurnResult {
  if (!Array.isArray(input.nextQueue) || input.nextQueue.length === 0) {
    throw new Error("runTurn requires a non-empty nextQueue");
  }

  if (!Number.isInteger(input.column) || input.column < 0 || input.column >= BOARD_COLUMNS) {
    throw new RangeError(`runTurn column must be between 0 and ${BOARD_COLUMNS - 1}`);
  }

  const nextBoard = cloneBoard(input.board);
  const dropRow = resolveDropRow(nextBoard, input.column);
  const powerEffect = input.currentPowerTile ?? null;

  if (dropRow === null) {
    const hasLegalMove = Array.from(
      { length: BOARD_COLUMNS },
      (_, column) => resolveDropRow(nextBoard, column) !== null,
    ).some(Boolean);

    return {
      board: nextBoard,
      dropBoard: nextBoard,
      scoreDelta: 0,
      comboLevel: 0,
      currentBlock: input.currentBlock,
      nextQueue: input.nextQueue,
      effects: [],
      powerEffect: null,
      timeBonusMs: 0,
      rounds: [],
      invalidMove: true,
      gameOver: !hasLegalMove,
    };
  }

  nextBoard[dropRow][input.column] = input.currentBlock;

  if (powerEffect === "blast") {
    for (let row = BOARD_ROWS - 1; row >= 0; row -= 1) {
      if (row !== dropRow && nextBoard[row][input.column] !== null) {
        nextBoard[row][input.column] = null;
        compressColumn(nextBoard, input.column);
        break;
      }
    }
  }

  const dropBoard = cloneBoard(nextBoard);
  const powerRounds = [];
  const pulseResult = powerEffect === "pulse"
    ? applyPulsePower(nextBoard, dropRow, input.column, input.currentBlock)
    : null;

  if (pulseResult) {
    powerRounds.push({
      board: pulseResult.board,
      baseScore: pulseResult.mergedValue,
      mergedValue: pulseResult.mergedValue,
      effect: pulseResult.effect,
    });
  }

  const mergeResult = resolveMerges(nextBoard, { row: dropRow, column: input.column });
  const comboLevel = mergeResult.comboLevel;
  const pulseRounds = powerRounds.map((round, index) => {
    const roundIndex = index + 1;
    const scoreDelta = getScoreForMerge(round.mergedValue, roundIndex);

    return {
      board: round.board,
      roundIndex,
      comboMultiplier: getComboMultiplier(roundIndex),
      baseScore: round.baseScore,
      scoreDelta,
      effects: [round.effect],
    };
  });
  const mergeRounds = mergeResult.rounds.map((round, index) => {
    const roundIndex = index + 1 + pulseRounds.length;
    const baseScore = round.mergedValues.reduce((total, value) => total + value, 0);
    const scoreDelta = round.mergedValues.reduce(
      (total, value) => total + getScoreForMerge(value, roundIndex),
      0,
    );

    return {
      board: round.board,
      roundIndex,
      comboMultiplier: getComboMultiplier(roundIndex),
      baseScore,
      scoreDelta,
      effects: round.effects,
    };
  });
  const rounds = [...pulseRounds, ...mergeRounds];
  const scoreDelta = rounds.reduce((total, round) => total + round.scoreDelta, 0);
  const timeBonusMs = powerEffect === "time" && rounds.length > 0 ? TIME_POWER_BONUS_MS : 0;
  const [nextCurrentBlock, ...remainingQueue] = input.nextQueue;
  const replenishedQueue = [
    ...remainingQueue,
    pickSpawnValue(input.random, input.spawnWeights),
  ] as unknown as TurnResult["nextQueue"];

  return {
    board: mergeResult.board,
    dropBoard,
    scoreDelta,
    comboLevel: rounds.length,
    currentBlock: nextCurrentBlock,
    nextQueue: replenishedQueue,
    effects: [...powerRounds.map((round) => round.effect), ...mergeResult.effects],
    powerEffect,
    timeBonusMs,
    rounds,
    invalidMove: false,
    gameOver: false,
  };
}
