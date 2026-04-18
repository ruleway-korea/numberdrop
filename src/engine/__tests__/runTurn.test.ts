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
    expect(result.invalidMove).toBe(false);
    expect(result.gameOver).toBe(false);
  });

  it("rejects a full selected column without ending the game when another column is open", () => {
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

    expect(result.board).toEqual(board);
    expect(result.nextQueue).toBe(nextQueue);
    expect(result.currentBlock).toBe(2);
    expect(result.invalidMove).toBe(true);
    expect(result.gameOver).toBe(false);
  });

  it("marks the game over when the selected column is blocked and no legal columns remain", () => {
    const board = createEmptyBoard();
    const nextQueue: TurnInput["nextQueue"] = [4, 8];

    for (let row = 0; row < board.length; row += 1) {
      for (let column = 0; column < board[row].length; column += 1) {
        setTileAt(board, row, column, 2);
      }
    }

    const result = runTurn({
      board,
      column: 0,
      currentBlock: 2,
      nextQueue,
      random: () => 0.1,
    });

    expect(result.invalidMove).toBe(true);
    expect(result.gameOver).toBe(true);
  });

  it("throws when the selected column is out of range", () => {
    const board = createEmptyBoard();

    expect(() =>
      runTurn({
        board,
        column: -1,
        currentBlock: 2,
        nextQueue: [4, 8],
        random: () => 0.1,
      }),
    ).toThrow(RangeError);
    expect(() =>
      runTurn({
        board,
        column: -1,
        currentBlock: 2,
        nextQueue: [4, 8],
        random: () => 0.1,
      }),
    ).toThrow("column must be between 0 and 5");

    expect(() =>
      runTurn({
        board,
        column: 6,
        currentBlock: 2,
        nextQueue: [4, 8],
        random: () => 0.1,
      }),
    ).toThrow(RangeError);
    expect(() =>
      runTurn({
        board,
        column: 6,
        currentBlock: 2,
        nextQueue: [4, 8],
        random: () => 0.1,
      }),
    ).toThrow("column must be between 0 and 5");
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
