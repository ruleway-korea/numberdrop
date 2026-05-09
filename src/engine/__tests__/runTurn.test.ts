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
    expect(result.rounds).toHaveLength(1);
    expect(result.rounds[0]).toMatchObject({
      roundIndex: 1,
      comboMultiplier: 1,
      baseScore: 4,
      scoreDelta: 4,
    });
    expect(result.currentBlock).toBe(4);
    expect(result.nextQueue).toEqual([8, 2]);
    expect(result.invalidMove).toBe(false);
    expect(result.gameOver).toBe(false);
  });

  it("returns deterministic per-round boards and scores for chained merges", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 0, 4);
    setTileAt(board, 6, 0, 2);

    const result = runTurn({
      board,
      column: 0,
      currentBlock: 2,
      nextQueue: [4, 8],
      random: () => 0.1,
    });

    expect(result.dropBoard[5][0]).toBe(2);
    expect(result.dropBoard[6][0]).toBe(2);
    expect(result.dropBoard[7][0]).toBe(4);
    expect(result.rounds).toHaveLength(2);
    expect(result.rounds[0].board[6][0]).toBe(4);
    expect(result.rounds[0].board[7][0]).toBe(4);
    expect(result.rounds[0].scoreDelta).toBe(4);
    expect(result.rounds[1].board[7][0]).toBe(8);
    expect(result.rounds[1].scoreDelta).toBe(12);
    expect(result.scoreDelta).toBe(16);
  });

  it("merges into the dropped cell when the active block creates a horizontal match", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 1, 8);

    const result = runTurn({
      board,
      column: 0,
      currentBlock: 8,
      nextQueue: [4, 8],
      random: () => 0.1,
    });

    expect(result.dropBoard[7][0]).toBe(8);
    expect(result.dropBoard[7][1]).toBe(8);
    expect(result.board[7][0]).toBe(16);
    expect(result.board[7][1]).toBeNull();
    expect(result.effects[0]).toMatchObject({ row: 7, column: 0, value: 16 });
  });

  it("uses blast power to clear the lowest tile in the dropped column before merges", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 0, 8);
    setTileAt(board, 6, 0, 4);

    const result = runTurn({
      board,
      column: 0,
      currentBlock: 2,
      currentPowerTile: "blast",
      nextQueue: [4, 8],
      random: () => 0.1,
    });

    expect(result.dropBoard[7][0]).toBe(4);
    expect(result.dropBoard[6][0]).toBe(2);
    expect(result.powerEffect).toBe("blast");
  });

  it("uses pulse power to fuse matching neighbors around the landing cell", () => {
    const board = createEmptyBoard();
    setTileAt(board, 6, 1, 2);

    const result = runTurn({
      board,
      column: 2,
      currentBlock: 2,
      currentPowerTile: "pulse",
      nextQueue: [4, 8],
      random: () => 0.1,
    });

    expect(result.rounds[0].board[7][2]).toBe(4);
    expect(result.rounds[0].board[6][1]).toBeNull();
    expect(result.rounds[0].scoreDelta).toBe(4);
    expect(result.powerEffect).toBe("pulse");
  });

  it("reports a time bonus when a time power tile creates a merge", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 0, 2);

    const result = runTurn({
      board,
      column: 0,
      currentBlock: 2,
      currentPowerTile: "time",
      nextQueue: [4, 8],
      random: () => 0.1,
    });

    expect(result.rounds).toHaveLength(1);
    expect(result.timeBonusMs).toBe(5_000);
    expect(result.powerEffect).toBe("time");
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
