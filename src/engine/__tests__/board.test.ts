import { describe, expect, it } from "@jest/globals";
import { BOARD_COLUMNS, BOARD_ROWS } from "@/engine/constants";
import { createEmptyBoard, getColumnHeight, setTileAt } from "@/engine/board";

describe("board helpers", () => {
  it("creates an empty 6x8 board", () => {
    const board = createEmptyBoard();

    expect(board.length).toBe(BOARD_ROWS);
    expect(board[0].length).toBe(BOARD_COLUMNS);
    expect(board.flat().every((cell) => cell === null)).toBe(true);
  });

  it("returns the height of a partially filled column", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 2, 2);
    setTileAt(board, 6, 2, 4);

    expect(getColumnHeight(board, 2)).toBe(2);
  });
});
