import { describe, expect, it } from "@jest/globals";
import { createEmptyBoard, setTileAt } from "@/engine/board";
import { resolveDropRow } from "@/engine/drop";
import { createSpawnQueue } from "@/engine/spawn";

describe("drop resolution", () => {
  it("lands on the bottom-most empty slot in a column", () => {
    const board = createEmptyBoard();

    expect(resolveDropRow(board, 0)).toBe(7);
  });

  it("lands on top of the highest occupied tile", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 1, 2);
    setTileAt(board, 6, 1, 4);

    expect(resolveDropRow(board, 1)).toBe(5);
  });

  it("returns null when the column is full", () => {
    const board = createEmptyBoard();
    for (let row = 0; row < 8; row += 1) {
      board[row][2] = 2;
    }

    expect(resolveDropRow(board, 2)).toBeNull();
  });

  it("creates a two-item preview queue", () => {
    const queue = createSpawnQueue(() => 0.1);

    expect(queue).toHaveLength(2);
    expect(queue[0]).toBe(2);
  });
});
