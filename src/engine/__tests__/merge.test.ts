import { describe, expect, it } from "@jest/globals";
import { createEmptyBoard, setTileAt } from "@/engine/board";
import { resolveMerges } from "@/engine/merge";
import { getScoreForMerge } from "@/engine/score";

describe("merge resolution", () => {
  it("merges vertically adjacent equal tiles into the lower cell", () => {
    const board = createEmptyBoard();
    setTileAt(board, 6, 0, 2);
    setTileAt(board, 7, 0, 2);

    const result = resolveMerges(board);

    expect(result.board[7][0]).toBe(4);
    expect(result.board[6][0]).toBeNull();
    expect(result.comboLevel).toBe(1);
  });

  it("scores a combo merge using the combo multiplier", () => {
    expect(getScoreForMerge(8, 2)).toBe(12);
    expect(getScoreForMerge(16, 3)).toBe(32);
  });
});
