import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { createEmptyBoard, setTileAt } from "@/engine/board";
import { BOARD_COLUMNS } from "@/engine/constants";
import { showRewardedContinue } from "@/services/ads";
import { trackEvent } from "@/services/analytics";
import { submitScore } from "@/services/leaderboard";
import { useGameStore } from "@/store/gameStore";

jest.mock("@/services/analytics", () => ({
  trackEvent: jest.fn(async () => undefined),
}));

jest.mock("@/services/leaderboard", () => ({
  submitScore: jest.fn(async () => undefined),
}));

jest.mock("@/services/ads", () => ({
  showRewardedContinue: jest.fn(async () => false),
}));

const mockedTrackEvent = trackEvent as jest.MockedFunction<typeof trackEvent>;
const mockedSubmitScore = submitScore as jest.MockedFunction<typeof submitScore>;
const mockedShowRewardedContinue =
  showRewardedContinue as jest.MockedFunction<typeof showRewardedContinue>;

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((innerResolve, innerReject) => {
    resolve = innerResolve;
    reject = innerReject;
  });

  return { promise, resolve, reject };
}

describe("gameStore", () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true);
    jest.clearAllMocks();
    mockedTrackEvent.mockResolvedValue(undefined);
    mockedSubmitScore.mockResolvedValue(undefined);
    mockedShowRewardedContinue.mockResolvedValue(false);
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

  it("keeps gameOver phase when rewarded continue is unavailable", async () => {
    useGameStore.setState((state) => ({
      ...state,
      phase: "gameOver",
      score: 42,
      bestScore: 100,
      currentBlock: 4,
      nextQueue: [2, 4],
      selectedColumn: 2,
    }));

    await useGameStore.getState().continueRun();

    const state = useGameStore.getState();

    expect(state.phase).toBe("gameOver");
    expect(state.score).toBe(42);
    expect(state.bestScore).toBe(100);
    expect(state.currentBlock).toBe(4);
    expect(state.nextQueue).toEqual([2, 4]);
    expect(state.selectedColumn).toBe(2);
  });

  it("returns to aiming and tracks continue when rewarded continue succeeds", async () => {
    mockedShowRewardedContinue.mockResolvedValueOnce(true);

    useGameStore.setState((state) => ({
      ...state,
      phase: "gameOver",
      score: 42,
      bestScore: 100,
      currentBlock: 4,
      nextQueue: [2, 4],
      selectedColumn: 2,
    }));

    await useGameStore.getState().continueRun();

    expect(useGameStore.getState().phase).toBe("aiming");
    expect(mockedTrackEvent).toHaveBeenCalledWith("continue_used", {
      score: 42,
    });
  });

  it("ignores a rewarded continue that resolves after restart", async () => {
    const deferredContinue = createDeferred<boolean>();
    mockedShowRewardedContinue.mockReturnValueOnce(deferredContinue.promise);

    useGameStore.setState((state) => ({
      ...state,
      phase: "gameOver",
      score: 42,
      bestScore: 100,
      currentBlock: 4,
      nextQueue: [2, 4],
      selectedColumn: 2,
    }));

    const pendingContinue = useGameStore.getState().continueRun();

    useGameStore.getState().restart();

    deferredContinue.resolve(true);
    await pendingContinue;

    const state = useGameStore.getState();

    expect(state.phase).toBe("aiming");
    expect(state.score).toBe(0);
    expect(mockedTrackEvent).not.toHaveBeenCalled();
  });

  it("deduplicates in-flight continue requests", async () => {
    const deferredContinue = createDeferred<boolean>();
    mockedShowRewardedContinue.mockReturnValueOnce(deferredContinue.promise);

    useGameStore.setState((state) => ({
      ...state,
      phase: "gameOver",
      score: 42,
      bestScore: 100,
      currentBlock: 4,
      nextQueue: [2, 4],
      selectedColumn: 2,
    }));

    const firstContinue = useGameStore.getState().continueRun();
    const secondContinue = useGameStore.getState().continueRun();

    deferredContinue.resolve(true);
    await Promise.all([firstContinue, secondContinue]);

    expect(mockedShowRewardedContinue).toHaveBeenCalledTimes(1);
    expect(mockedTrackEvent).toHaveBeenCalledTimes(1);
    expect(mockedTrackEvent).toHaveBeenCalledWith("continue_used", {
      score: 42,
    });
  });

  it("tracks run end and submits score when a drop ends the run", async () => {
    mockedTrackEvent.mockRejectedValueOnce(new Error("analytics offline"));
    mockedSubmitScore.mockRejectedValueOnce(new Error("leaderboard offline"));

    const board = createEmptyBoard();

    for (let row = 0; row < board.length; row += 1) {
      for (let column = 0; column < BOARD_COLUMNS; column += 1) {
        setTileAt(board, row, column, 2);
      }
    }

    useGameStore.setState((state) => ({
      ...state,
      board,
      phase: "aiming",
      score: 12,
      bestScore: 24,
      currentBlock: 2,
      nextQueue: [4, 8],
      selectedColumn: 0,
    }));

    expect(() => {
      useGameStore.getState().commitDrop(0);
    }).not.toThrow();

    await Promise.resolve();

    const state = useGameStore.getState();

    expect(state.phase).toBe("gameOver");
    expect(mockedTrackEvent).toHaveBeenCalledWith("run_ended", {
      score: 12,
      bestScore: 24,
    });
    expect(mockedSubmitScore).toHaveBeenCalledWith(12);
  });

  it("swallows synchronous side-effect throws on game over", () => {
    mockedTrackEvent.mockImplementationOnce(() => {
      throw new Error("analytics sync failure");
    });
    mockedSubmitScore.mockImplementationOnce(() => {
      throw new Error("leaderboard sync failure");
    });

    const board = createEmptyBoard();

    for (let row = 0; row < board.length; row += 1) {
      for (let column = 0; column < BOARD_COLUMNS; column += 1) {
        setTileAt(board, row, column, 2);
      }
    }

    useGameStore.setState((state) => ({
      ...state,
      board,
      phase: "aiming",
      score: 12,
      bestScore: 24,
      currentBlock: 2,
      nextQueue: [4, 8],
      selectedColumn: 0,
    }));

    expect(() => {
      useGameStore.getState().commitDrop(0);
    }).not.toThrow();

    const state = useGameStore.getState();

    expect(state.phase).toBe("gameOver");
    expect(state.score).toBe(12);
  });

  it("swallows synchronous analytics throws after a successful continue", async () => {
    mockedShowRewardedContinue.mockResolvedValueOnce(true);
    mockedTrackEvent.mockImplementationOnce(() => {
      throw new Error("analytics sync failure");
    });

    useGameStore.setState((state) => ({
      ...state,
      phase: "gameOver",
      score: 42,
      bestScore: 100,
      currentBlock: 4,
      nextQueue: [2, 4],
      selectedColumn: 2,
    }));

    await expect(useGameStore.getState().continueRun()).resolves.toBeUndefined();
    expect(useGameStore.getState().phase).toBe("aiming");
  });
});
