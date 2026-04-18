import { BOARD_ROWS } from "@/engine/constants";
import type { Board } from "@/engine/types";

export function resolveDropRow(board: Board, column: number): number | null {
  for (let row = BOARD_ROWS - 1; row >= 0; row -= 1) {
    if (board[row][column] === null) {
      return row;
    }
  }

  return null;
}
