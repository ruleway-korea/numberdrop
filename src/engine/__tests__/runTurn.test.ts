import { describe, expect, it } from "@jest/globals";
import { createEmptyBoard, setTileAt } from "@/engine/board";
import { runTurn } from "@/engine/runTurn";
import type { TurnInput } from "@/engine/types";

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

  it("preserves the existing queue reference when the column is full", () => {
    const board = createEmptyBoard();
    const nextQueue: TurnInput["nextQueue"] = [4, 8];

    for (let row = 0; row < board.length; row += 1) {
      setTileAt(board, row, 0, 2);
    }

    const result = runTurn({
      board,
      column: 0,
      currentBlock: 2,
      nextQueue,
      random: () => 0.1,
    });

    expect(result.nextQueue).toBe(nextQueue);
    expect(result.gameOver).toBe(true);
  });

  it("rejects an empty next queue before it can return an undefined currentBlock", () => {
    const board = createEmptyBoard();

    expect(() =>
      runTurn({
        board,
        column: 0,
        currentBlock: 2,
        nextQueue: [] as unknown as TurnInput["nextQueue"],
        random: () => 0.1,
      }),
    ).toThrow("non-empty nextQueue");
  });
});
