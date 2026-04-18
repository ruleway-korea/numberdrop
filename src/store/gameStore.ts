import { create } from "zustand";
import { createEmptyBoard } from "@/engine/board";
import { BOARD_COLUMNS } from "@/engine/constants";
import { createSpawnQueue, pickSpawnValue } from "@/engine/spawn";
import { runTurn } from "@/engine/runTurn";
import type { SessionPhase, TileValue, TurnInput } from "@/engine/types";
import { showRewardedContinue } from "@/services/ads";
import { trackEvent } from "@/services/analytics";
import { submitScore } from "@/services/leaderboard";
import { loadBestScore, saveBestScore } from "@/services/storage";

type PreviewQueue = TurnInput["nextQueue"];

export type GameState = {
  board: ReturnType<typeof createEmptyBoard>;
  phase: SessionPhase;
  score: number;
  bestScore: number;
  currentBlock: TileValue | null;
  nextQueue: PreviewQueue;
  selectedColumn: number;
  hydrateBestScore: () => Promise<void>;
  startRun: () => void;
  setSelectedColumn: (column: number) => void;
  commitDrop: (column: number) => void;
  continueRun: () => Promise<void>;
  restart: () => void;
};

function toPreviewQueue(queue: TileValue[]): PreviewQueue {
  if (queue.length === 0) {
    throw new Error("gameStore requires a non-empty spawn queue");
  }

  return queue as PreviewQueue;
}

function createRunState(random: () => number) {
  return {
    board: createEmptyBoard(),
    phase: "aiming" as const,
    score: 0,
    currentBlock: pickSpawnValue(random),
    nextQueue: toPreviewQueue(createSpawnQueue(random)),
    selectedColumn: 0,
  };
}

function runNonBlocking(effect: () => Promise<unknown> | unknown) {
  try {
    void Promise.resolve(effect()).catch(() => undefined);
  } catch {
    // Ignore service failures and keep gameplay responsive.
  }
}

export const useGameStore = create<GameState>((set, get) => {
  let runSessionId = 0;
  let activeContinueRequestId: number | null = null;
  let continueRequestSequence = 0;

  return ({
  board: createEmptyBoard(),
  phase: "ready",
  score: 0,
  bestScore: 0,
  currentBlock: null,
  nextQueue: [2, 2],
  selectedColumn: 0,
  hydrateBestScore: async () => {
    const storedBestScore = await loadBestScore();

    if (storedBestScore === null) {
      return;
    }

    set((state) => ({
      bestScore: Math.max(state.bestScore, storedBestScore),
    }));
  },
  startRun: () => {
    runSessionId += 1;
    activeContinueRequestId = null;

    set((state) => ({
      ...state,
      ...createRunState(Math.random),
    }));
  },
  setSelectedColumn: (column) => {
    if (!Number.isInteger(column) || column < 0 || column >= BOARD_COLUMNS) {
      return;
    }

    set({ selectedColumn: column });
  },
  commitDrop: (column) => {
    const state = get();

    if (
      !Number.isInteger(column) ||
      column < 0 ||
      column >= BOARD_COLUMNS ||
      state.phase !== "aiming" ||
      state.currentBlock === null
    ) {
      return;
    }

    const result = runTurn({
      board: state.board,
      column,
      currentBlock: state.currentBlock,
      nextQueue: state.nextQueue,
      random: Math.random,
    });

    if (result.invalidMove && !result.gameOver) {
      set({
        phase: "aiming",
        selectedColumn: column,
      });
      return;
    }

    const score = state.score + result.scoreDelta;
    const bestScore = Math.max(state.bestScore, score);
    const hasNewBestScore = bestScore > state.bestScore;

    set({
      board: result.board,
      phase: result.gameOver ? "gameOver" : "aiming",
      score,
      bestScore,
      currentBlock: result.currentBlock,
      nextQueue: result.nextQueue,
      selectedColumn: column,
    });

    if (hasNewBestScore) {
      runNonBlocking(() => saveBestScore(bestScore));
    }

    if (result.gameOver) {
      runNonBlocking(() => trackEvent("run_ended", { score, bestScore }));
      runNonBlocking(() => submitScore(score));
    }
  },
  continueRun: async () => {
    const state = get();

    if (state.phase !== "gameOver" || activeContinueRequestId !== null) {
      return;
    }

    const requestId = continueRequestSequence + 1;
    continueRequestSequence = requestId;
    activeContinueRequestId = requestId;
    const expectedRunSessionId = runSessionId;
    const expectedScore = state.score;

    let rewarded = false;

    try {
      rewarded = await showRewardedContinue();
    } catch {
      rewarded = false;
    } finally {
      if (activeContinueRequestId === requestId) {
        activeContinueRequestId = null;
      }
    }

    const latestState = get();

    if (
      !rewarded ||
      runSessionId !== expectedRunSessionId ||
      latestState.phase !== "gameOver"
    ) {
      return;
    }

    set({ phase: "aiming" });
    runNonBlocking(() => trackEvent("continue_used", { score: expectedScore }));
  },
  restart: () => {
    get().startRun();
  },
  });
});
