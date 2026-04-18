import { BOARD_COLUMNS, BOARD_ROWS } from "@/engine/constants";
import type { Board, Cell, TileValue } from "@/engine/types";

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: BOARD_COLUMNS }, () => null as Cell),
  );
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

export function setTileAt(board: Board, row: number, column: number, value: TileValue): void {
  board[row][column] = value;
}

export function getColumnHeight(board: Board, column: number): number {
  let height = 0;

  for (let row = BOARD_ROWS - 1; row >= 0; row -= 1) {
    if (board[row][column] === null) {
      break;
    }

    height += 1;
  }

  return height;
}
