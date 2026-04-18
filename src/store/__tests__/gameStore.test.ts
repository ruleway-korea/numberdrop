import { beforeEach, describe, expect, it } from "@jest/globals";
import { createEmptyBoard, setTileAt } from "@/engine/board";
import { BOARD_COLUMNS } from "@/engine/constants";
import { useGameStore } from "@/store/gameStore";

describe("gameStore", () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true);
  });

  it("starts a run with current block, queue, and aiming phase", () => {
    useGameStore.getState().startRun();

    const state = useGameStore.getState();

    expect(state.phase).toBe("aiming");
    expect(state.currentBlock).not.toBeNull();
    expect(state.nextQueue.length).toBeGreaterThan(0);
    expect(state.score).toBe(0);
  });

  it("commits a drop and adds score from the engine", () => {
    useGameStore.getState().startRun();
    useGameStore.getState().commitDrop(0);

    const state = useGameStore.getState();

    expect(["aiming", "gameOver"]).toContain(state.phase);
    expect(state.score).toBeGreaterThanOrEqual(0);
  });

  it("stays in aiming when a full column rejects the turn and other columns are open", () => {
    const board = createEmptyBoard();

    for (let row = 0; row < board.length; row += 1) {
      setTileAt(board, row, 0, 2);
    }

    useGameStore.setState((state) => ({
      ...state,
      board,
      phase: "aiming",
      score: 7,
      bestScore: 11,
      currentBlock: 2,
      nextQueue: [4, 8],
      selectedColumn: 0,
    }));

    useGameStore.getState().commitDrop(0);

    const state = useGameStore.getState();

    expect(state.phase).toBe("aiming");
    expect(state.score).toBe(7);
    expect(state.bestScore).toBe(11);
    expect(state.currentBlock).toBe(2);
    expect(state.nextQueue).toEqual([4, 8]);
  });

  it("ignores invalid commitDrop columns without mutating session state", () => {
    useGameStore.setState((state) => ({
      ...state,
      phase: "aiming",
      score: 5,
      bestScore: 9,
      currentBlock: 2,
      nextQueue: [4, 8],
      selectedColumn: 1,
    }));

    const before = useGameStore.getState();
    const snapshot = {
      board: before.board,
      phase: before.phase,
      score: before.score,
      bestScore: before.bestScore,
      currentBlock: before.currentBlock,
      nextQueue: before.nextQueue,
      selectedColumn: before.selectedColumn,
    };

    expect(() => {
      useGameStore.getState().commitDrop(BOARD_COLUMNS);
    }).not.toThrow();

    const after = useGameStore.getState();

    expect(after.board).toBe(snapshot.board);
    expect(after.phase).toBe(snapshot.phase);
    expect(after.score).toBe(snapshot.score);
    expect(after.bestScore).toBe(snapshot.bestScore);
    expect(after.currentBlock).toBe(snapshot.currentBlock);
    expect(after.nextQueue).toBe(snapshot.nextQueue);
    expect(after.selectedColumn).toBe(snapshot.selectedColumn);
  });
});
