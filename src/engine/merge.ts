import { cloneBoard } from "@/engine/board";
import { BOARD_COLUMNS, BOARD_ROWS } from "@/engine/constants";
import type { Board, EffectEvent, TileValue } from "@/engine/types";

export type MergeRound = {
  board: Board;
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

type CellPosition = {
  row: number;
  column: number;
};

function isSameCell(left: CellPosition, right: CellPosition) {
  return left.row === right.row && left.column === right.column;
}

function getTargetCell(cells: CellPosition[], preferredTarget?: CellPosition | null) {
  if (preferredTarget) {
    const preferredCell = cells.find((cell) => isSameCell(cell, preferredTarget));

    if (preferredCell) {
      return preferredCell;
    }
  }

  const lowestRow = Math.max(...cells.map((cell) => cell.row));
  const centerColumn = (BOARD_COLUMNS - 1) / 2;
  const lowestCells = cells.filter((cell) => cell.row === lowestRow);

  return lowestCells.reduce((best, cell) => {
    const bestDistance = Math.abs(best.column - centerColumn);
    const cellDistance = Math.abs(cell.column - centerColumn);

    if (cellDistance < bestDistance) {
      return cell;
    }

    if (cellDistance === bestDistance && cell.column > best.column) {
      return cell;
    }

    return best;
  }, lowestCells[0]);
}

function compressColumns(board: Board) {
  const compressed = cloneBoard(board);

  for (let column = 0; column < BOARD_COLUMNS; column += 1) {
    const values: TileValue[] = [];

    for (let row = BOARD_ROWS - 1; row >= 0; row -= 1) {
      const value = compressed[row][column];

      if (value !== null) {
        values.push(value);
      }

      compressed[row][column] = null;
    }

    values.forEach((value, index) => {
      compressed[BOARD_ROWS - 1 - index][column] = value;
    });
  }

  return compressed;
}

function findMergeGroups(board: Board, preferredTarget?: CellPosition | null) {
  const visited = Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: BOARD_COLUMNS }, () => false),
  );
  const groups: Array<{ value: TileValue; cells: CellPosition[]; target: CellPosition }> = [];

  for (let row = BOARD_ROWS - 1; row >= 0; row -= 1) {
    for (let column = 0; column < BOARD_COLUMNS; column += 1) {
      const value = board[row][column];

      if (value === null || visited[row][column]) {
        continue;
      }

      const cells: CellPosition[] = [];
      const stack: CellPosition[] = [{ row, column }];
      visited[row][column] = true;

      while (stack.length > 0) {
        const cell = stack.pop()!;
        cells.push(cell);

        [
          { row: cell.row - 1, column: cell.column },
          { row: cell.row + 1, column: cell.column },
          { row: cell.row, column: cell.column - 1 },
          { row: cell.row, column: cell.column + 1 },
        ].forEach((neighbor) => {
          if (
            neighbor.row < 0 ||
            neighbor.row >= BOARD_ROWS ||
            neighbor.column < 0 ||
            neighbor.column >= BOARD_COLUMNS ||
            visited[neighbor.row][neighbor.column] ||
            board[neighbor.row][neighbor.column] !== value
          ) {
            return;
          }

          visited[neighbor.row][neighbor.column] = true;
          stack.push(neighbor);
        });
      }

      if (cells.length >= 2) {
        groups.push({
          value,
          cells,
          target: getTargetCell(cells, preferredTarget),
        });
      }
    }
  }

  return groups;
}

export function resolveMerges(board: Board, preferredTarget?: CellPosition | null): MergeResolution {
  let nextBoard = cloneBoard(board);
  const mergedValues: TileValue[] = [];
  const effects: EffectEvent[] = [];
  const rounds: MergeRound[] = [];

  while (true) {
    const roundGroups = findMergeGroups(nextBoard, preferredTarget);

    if (roundGroups.length === 0) {
      break;
    }

    const roundBoard = cloneBoard(nextBoard);
    const roundMergedValues: TileValue[] = [];
    const roundEffects: EffectEvent[] = [];

    for (const group of roundGroups) {
      const mergedValue = group.value * 2;

      group.cells.forEach((cell) => {
        roundBoard[cell.row][cell.column] = null;
      });
      roundBoard[group.target.row][group.target.column] = mergedValue;
      roundMergedValues.push(mergedValue);

      const effect: EffectEvent = {
        type: "merge",
        row: group.target.row,
        column: group.target.column,
        value: mergedValue,
      };

      roundEffects.push(effect);
      mergedValues.push(mergedValue);
      effects.push(effect);
    }

    const compressedBoard = compressColumns(roundBoard);

    rounds.push({
      board: compressedBoard,
      mergedValues: roundMergedValues,
      effects: roundEffects,
    });
    nextBoard = compressedBoard;
  }

  return {
    board: nextBoard,
    comboLevel: rounds.length,
    mergedValues,
    effects,
    rounds,
  };
}
