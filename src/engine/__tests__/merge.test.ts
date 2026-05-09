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
    expect(result.mergedValues).toEqual([4]);
    expect(result.comboLevel).toBe(1);
  });

  it("resolves a vertical chain across deterministic rounds", () => {
    const board = createEmptyBoard();
    setTileAt(board, 5, 0, 2);
    setTileAt(board, 6, 0, 2);
    setTileAt(board, 7, 0, 4);

    const result = resolveMerges(board);

    expect(result.board[7][0]).toBe(8);
    expect(result.board[6][0]).toBeNull();
    expect(result.board[5][0]).toBeNull();
    expect(result.mergedValues).toEqual([4, 8]);
    expect(result.comboLevel).toBe(2);
  });

  it("merges multiple columns in the same round deterministically", () => {
    const board = createEmptyBoard();
    setTileAt(board, 6, 0, 2);
    setTileAt(board, 7, 0, 2);
    setTileAt(board, 6, 1, 4);
    setTileAt(board, 7, 1, 4);

    const result = resolveMerges(board);

    expect(result.board[7][0]).toBe(4);
    expect(result.board[6][0]).toBeNull();
    expect(result.board[7][1]).toBe(8);
    expect(result.board[6][1]).toBeNull();
    expect(result.mergedValues).toEqual([4, 8]);
    expect(result.comboLevel).toBe(1);
  });

  it("merges horizontally adjacent equal tiles into the lower center cell and compresses columns", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 1, 8);
    setTileAt(board, 7, 2, 8);

    const result = resolveMerges(board);

    expect(result.board[7][1]).toBeNull();
    expect(result.board[7][2]).toBe(16);
    expect(result.mergedValues).toEqual([16]);
    expect(result.comboLevel).toBe(1);
  });

  it("uses the preferred target when that cell is part of a horizontal merge", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 0, 8);
    setTileAt(board, 7, 1, 8);

    const result = resolveMerges(board, { row: 7, column: 0 });

    expect(result.board[7][0]).toBe(16);
    expect(result.board[7][1]).toBeNull();
    expect(result.effects[0]).toMatchObject({ row: 7, column: 0, value: 16 });
  });

  it("merges connected groups larger than two into one doubled value", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 1, 4);
    setTileAt(board, 7, 2, 4);
    setTileAt(board, 6, 2, 4);

    const result = resolveMerges(board);

    expect(result.board[7][2]).toBe(8);
    expect(result.board[7][1]).toBeNull();
    expect(result.board[6][2]).toBeNull();
    expect(result.mergedValues).toEqual([8]);
  });

  it("scores a combo merge using the combo multiplier", () => {
    expect(getScoreForMerge(8, 2)).toBe(12);
    expect(getScoreForMerge(16, 3)).toBe(32);
  });
});
