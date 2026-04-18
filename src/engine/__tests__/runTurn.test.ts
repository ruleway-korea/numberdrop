import { describe, expect, it } from "@jest/globals";
import { createEmptyBoard, setTileAt } from "@/engine/board";
import { runTurn } from "@/engine/runTurn";

describe("runTurn", () => {
  it("drops a tile, resolves a merge, and returns the next queue", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 0, 2);

    const result = runTurn({
      board,
      column: 0,
      currentBlock: 2,
      nextQueue: [4, 8],
      random: () => 0.1,
    });

    expect(result.board[7][0]).toBe(4);
    expect(result.scoreDelta).toBe(4);
    expect(result.currentBlock).toBe(4);
    expect(result.nextQueue).toEqual([8, 2]);
    expect(result.gameOver).toBe(false);
  });
});
