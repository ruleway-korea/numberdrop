import { create } from "zustand";
import { createEmptyBoard } from "@/engine/board";
import {
  BOARD_COLUMNS,
  REACTOR_ENERGY_MAX,
  RUN_DURATION_MS,
  TARGET_TILE_VALUE,
  TIME_BONUS_X2_THRESHOLD_MS,
  TIME_BONUS_X3_THRESHOLD_MS,
} from "@/engine/constants";
import { resolveDropRow } from "@/engine/drop";
import { createSpawnQueue, getAdaptiveSpawnWeights, pickSpawnValue } from "@/engine/spawn";
import { runTurn } from "@/engine/runTurn";
import { getComboMultiplier } from "@/engine/score";
import type { PowerTileKind, SessionPhase, TileValue, TurnInput } from "@/engine/types";
import { showRewardedContinue } from "@/services/ads";
import { trackEvent } from "@/services/analytics";
import { submitScore } from "@/services/leaderboard";
import { loadBestScore, saveBestScore } from "@/services/storage";

type PreviewQueue = TurnInput["nextQueue"];
type TimeBonusMultiplier = 1 | 2 | 3;
type MilestoneValue = 2048 | 4096;

export type ScoreEvent = {
  id: number;
  roundIndex: number;
  comboLevel: number;
  comboMultiplier: number;
  timeMultiplier: TimeBonusMultiplier;
  totalMultiplier: number;
  scoreDelta: number;
};

type PendingMergeRound = TurnInput extends never
  ? never
  : {
      board: ReturnType<typeof createEmptyBoard>;
      roundIndex: number;
      comboMultiplier: number;
      baseScore: number;
      scoreDelta: number;
    };

type PendingTurnCompletion = {
  currentBlock: TileValue;
  nextQueue: PreviewQueue;
  gameOver: boolean;
  timeBonusMs: number;
  consumedPowerTile: boolean;
};

export type GameState = {
  board: ReturnType<typeof createEmptyBoard>;
  phase: SessionPhase;
  score: number;
  bestScore: number;
  columnScores: number[];
  deadlineAt: number | null;
  remainingMs: number;
  timeBonusMultiplier: TimeBonusMultiplier;
  reactorEnergy: number;
  currentPowerTile: PowerTileKind | null;
  reachedMilestones: MilestoneValue[];
  lastMilestone: { id: number; value: MilestoneValue } | null;
  currentBlock: TileValue | null;
  nextQueue: PreviewQueue;
  selectedColumn: number;
  lastDrop: { row: number; column: number; value: TileValue } | null;
  lastCombo: { id: number; comboLevel: number; multiplier: number; scoreDelta: number } | null;
  lastScoreEvent: ScoreEvent | null;
  pendingMergeRounds: PendingMergeRound[];
  pendingTurnCompletion: PendingTurnCompletion | null;
  hydrateBestScore: () => Promise<void>;
  prepareRun: () => void;
  startRun: () => void;
  setSelectedColumn: (column: number) => void;
  tickClock: (now?: number) => void;
  commitDrop: (column: number) => void;
  playNextMergeRound: () => void;
  continueRun: () => Promise<void>;
  restart: () => void;
};

function toPreviewQueue(queue: TileValue[]): PreviewQueue {
  if (queue.length === 0) {
    throw new Error("gameStore requires a non-empty spawn queue");
  }

  return queue as PreviewQueue;
}

function getTimeBonusMultiplier(remainingMs: number): TimeBonusMultiplier {
  if (remainingMs <= TIME_BONUS_X3_THRESHOLD_MS) {
    return 3;
  }

  if (remainingMs <= TIME_BONUS_X2_THRESHOLD_MS) {
    return 2;
  }

  return 1;
}

function pickPowerTile(random: () => number): PowerTileKind {
  const roll = random();

  if (roll < 0.34) {
    return "pulse";
  }

  if (roll < 0.67) {
    return "blast";
  }

  return "time";
}

function findNewMilestone(board: ReturnType<typeof createEmptyBoard>, reachedMilestones: MilestoneValue[]) {
  const values = board.flat().filter((value): value is TileValue => value !== null);

  if (values.some((value) => value >= TARGET_TILE_VALUE) && !reachedMilestones.includes(4096)) {
    return 4096;
  }

  if (values.some((value) => value >= 2048) && !reachedMilestones.includes(2048)) {
    return 2048;
  }

  return null;
}

function findBestTile(board: ReturnType<typeof createEmptyBoard>) {
  return Math.max(0, ...board.flat().filter((value): value is TileValue => value !== null));
}

function createRunState(random: () => number, now: number) {
  return {
    board: createEmptyBoard(),
    phase: "aiming" as const,
    score: 0,
    columnScores: Array.from({ length: BOARD_COLUMNS }, () => 0),
    deadlineAt: now + RUN_DURATION_MS,
    remainingMs: RUN_DURATION_MS,
    timeBonusMultiplier: 1 as const,
    reactorEnergy: 0,
    currentPowerTile: null,
    reachedMilestones: [],
    lastMilestone: null,
    currentBlock: pickSpawnValue(random),
    nextQueue: toPreviewQueue(createSpawnQueue(random)),
    selectedColumn: 0,
    lastDrop: null,
    lastCombo: null,
    lastScoreEvent: null,
    pendingMergeRounds: [],
    pendingTurnCompletion: null,
  };
}

function createReadyState() {
  return {
    board: createEmptyBoard(),
    phase: "ready" as const,
    score: 0,
    columnScores: Array.from({ length: BOARD_COLUMNS }, () => 0),
    deadlineAt: null,
    remainingMs: RUN_DURATION_MS,
    timeBonusMultiplier: 1 as const,
    reactorEnergy: 0,
    currentPowerTile: null,
    reachedMilestones: [],
    lastMilestone: null,
    currentBlock: null,
    nextQueue: [2, 2] as PreviewQueue,
    selectedColumn: 0,
    lastDrop: null,
    lastCombo: null,
    lastScoreEvent: null,
    pendingMergeRounds: [],
    pendingTurnCompletion: null,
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
  let comboEventId = 0;
  let activeContinueRequestId: number | null = null;
  let continueRequestSequence = 0;

  return ({
  board: createEmptyBoard(),
  phase: "ready",
  score: 0,
  bestScore: 0,
  columnScores: Array.from({ length: BOARD_COLUMNS }, () => 0),
  deadlineAt: null,
  remainingMs: RUN_DURATION_MS,
  timeBonusMultiplier: 1,
  reactorEnergy: 0,
  currentPowerTile: null,
  reachedMilestones: [],
  lastMilestone: null,
  currentBlock: null,
  nextQueue: [2, 2],
  selectedColumn: 0,
  lastDrop: null,
  lastCombo: null,
  lastScoreEvent: null,
  pendingMergeRounds: [],
  pendingTurnCompletion: null,
  hydrateBestScore: async () => {
    const storedBestScore = await loadBestScore();

    if (storedBestScore === null) {
      return;
    }

    set((state) => ({
      bestScore: Math.max(state.bestScore, storedBestScore),
    }));
  },
  prepareRun: () => {
    activeContinueRequestId = null;
    set((state) => ({
      ...state,
      ...createReadyState(),
    }));
  },
  startRun: () => {
    runSessionId += 1;
    activeContinueRequestId = null;
    const now = Date.now();

    set((state) => ({
      ...state,
      ...createRunState(Math.random, now),
    }));
  },
  setSelectedColumn: (column) => {
    if (get().phase !== "aiming") {
      return;
    }

    if (!Number.isInteger(column) || column < 0 || column >= BOARD_COLUMNS) {
      return;
    }

    set({ selectedColumn: column });
  },
  tickClock: (now = Date.now()) => {
    const state = get();

    if (state.phase !== "aiming" || state.deadlineAt === null) {
      return;
    }

    const remainingMs = Math.max(0, state.deadlineAt - now);
    const timeBonusMultiplier = getTimeBonusMultiplier(remainingMs);

    if (remainingMs > 0) {
      set({ remainingMs, timeBonusMultiplier });
      return;
    }

    set({
      phase: "gameOver",
      remainingMs: 0,
      timeBonusMultiplier,
    });

    runNonBlocking(() => trackEvent("run_ended", { score: state.score, bestScore: state.bestScore }));
    runNonBlocking(() => submitScore(state.score));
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

    const dropRow = resolveDropRow(state.board, column);
    const result = runTurn({
      board: state.board,
      column,
      currentBlock: state.currentBlock,
      currentPowerTile: state.currentPowerTile,
      nextQueue: state.nextQueue,
      spawnWeights: getAdaptiveSpawnWeights({
        score: state.score,
        bestTile: findBestTile(state.board),
      }),
      random: Math.random,
    });

    if (result.invalidMove && !result.gameOver) {
      set({
        phase: "aiming",
        selectedColumn: column,
      });
      return;
    }

    const timeMultiplier = state.timeBonusMultiplier;
    const finalScoreDelta = Math.round(result.scoreDelta * timeMultiplier);
    const score = state.score + finalScoreDelta;
    const bestScore = Math.max(state.bestScore, score);
    const hasNewBestScore = bestScore > state.bestScore;
    const comboMultiplier = getComboMultiplier(result.comboLevel);
    const lastCombo = result.comboLevel > 1
      ? {
          id: comboEventId + 1,
          comboLevel: result.comboLevel,
          multiplier: comboMultiplier,
          scoreDelta: finalScoreDelta,
        }
      : null;
    const lastScoreEvent = finalScoreDelta > 0
      ? {
          id: comboEventId + 1,
          roundIndex: 1,
          comboLevel: result.comboLevel,
          comboMultiplier,
          timeMultiplier,
          totalMultiplier: comboMultiplier * timeMultiplier,
          scoreDelta: finalScoreDelta,
        }
      : null;

    if (lastScoreEvent) {
      comboEventId = lastScoreEvent.id;
    }

    if (!result.invalidMove && result.rounds.length > 0) {
      set({
        board: result.dropBoard,
        phase: "resolving",
        selectedColumn: column,
        lastCombo: null,
        lastScoreEvent: null,
        pendingMergeRounds: result.rounds,
        pendingTurnCompletion: {
          currentBlock: result.currentBlock,
          nextQueue: result.nextQueue,
          gameOver: result.gameOver,
          timeBonusMs: result.timeBonusMs,
          consumedPowerTile: result.powerEffect !== null,
        },
        lastDrop: dropRow === null
          ? null
          : {
              row: dropRow,
              column,
              value: state.currentBlock,
            },
      });
      return;
    }

    set({
      board: result.board,
      phase: result.gameOver ? "gameOver" : "aiming",
      score,
      bestScore,
      columnScores: state.columnScores.map((columnScore, index) =>
        index === column ? columnScore + finalScoreDelta : columnScore,
      ),
      currentBlock: result.currentBlock,
      currentPowerTile: result.powerEffect ? null : state.currentPowerTile,
      nextQueue: result.nextQueue,
      selectedColumn: column,
      lastCombo,
      lastScoreEvent,
      pendingMergeRounds: [],
      pendingTurnCompletion: null,
      lastDrop: result.invalidMove || dropRow === null || result.board[dropRow][column] === null
        ? null
        : {
            row: dropRow,
            column,
            value: result.board[dropRow][column],
          },
    });

    if (hasNewBestScore) {
      runNonBlocking(() => saveBestScore(bestScore));
    }

    if (result.gameOver) {
      runNonBlocking(() => trackEvent("run_ended", { score, bestScore }));
      runNonBlocking(() => submitScore(score));
    }
  },
  playNextMergeRound: () => {
    const state = get();

    if (state.phase !== "resolving" || state.pendingMergeRounds.length === 0) {
      return;
    }

    const [round, ...remainingRounds] = state.pendingMergeRounds;
    const timeMultiplier = state.timeBonusMultiplier;
    const scoreDelta = Math.round(round.scoreDelta * timeMultiplier);
    const score = state.score + scoreDelta;
    const bestScore = Math.max(state.bestScore, score);
    const hasNewBestScore = bestScore > state.bestScore;
    const id = comboEventId + 1;
    comboEventId = id;
    const lastCombo = round.roundIndex > 1
      ? {
          id,
          comboLevel: round.roundIndex,
          multiplier: round.comboMultiplier,
          scoreDelta,
        }
      : null;
    const lastScoreEvent: ScoreEvent = {
      id,
      roundIndex: round.roundIndex,
      comboLevel: round.roundIndex,
      comboMultiplier: round.comboMultiplier,
      timeMultiplier,
      totalMultiplier: round.comboMultiplier * timeMultiplier,
      scoreDelta,
    };
    const isFinalRound = remainingRounds.length === 0;
    const completion = state.pendingTurnCompletion;
    const nextPhase = isFinalRound ? (completion?.gameOver ? "gameOver" : "aiming") : "resolving";
    const chargedEnergy = Math.min(REACTOR_ENERGY_MAX, state.reactorEnergy + 1);
    const shouldPreparePowerTile = isFinalRound && chargedEnergy >= REACTOR_ENERGY_MAX;
    const currentPowerTile = shouldPreparePowerTile
      ? pickPowerTile(Math.random)
      : isFinalRound && completion?.consumedPowerTile
        ? null
        : state.currentPowerTile;
    const reactorEnergy = shouldPreparePowerTile ? 0 : chargedEnergy;
    const timeBonusMs = isFinalRound ? completion?.timeBonusMs ?? 0 : 0;
    const remainingMs = state.remainingMs + timeBonusMs;
    const deadlineAt = state.deadlineAt === null ? null : state.deadlineAt + timeBonusMs;
    const newMilestone = findNewMilestone(round.board, state.reachedMilestones);
    const milestoneId = newMilestone ? id : state.lastMilestone?.id ?? 0;

    set({
      board: round.board,
      phase: nextPhase,
      score,
      bestScore,
      reactorEnergy,
      currentPowerTile,
      remainingMs,
      deadlineAt,
      reachedMilestones: newMilestone ? [...state.reachedMilestones, newMilestone] : state.reachedMilestones,
      lastMilestone: newMilestone ? { id: milestoneId, value: newMilestone } : state.lastMilestone,
      columnScores: state.columnScores.map((columnScore, index) =>
        index === state.selectedColumn ? columnScore + scoreDelta : columnScore,
      ),
      currentBlock: isFinalRound && completion ? completion.currentBlock : state.currentBlock,
      nextQueue: isFinalRound && completion ? completion.nextQueue : state.nextQueue,
      lastCombo,
      lastScoreEvent,
      pendingMergeRounds: remainingRounds,
      pendingTurnCompletion: isFinalRound ? null : completion,
      lastDrop: null,
    });

    if (hasNewBestScore) {
      runNonBlocking(() => saveBestScore(bestScore));
    }

    if (isFinalRound && completion?.gameOver) {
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
    get().prepareRun();
  },
  });
});
