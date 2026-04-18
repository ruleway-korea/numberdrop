# Number Drop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a launch-ready Expo mobile version of Number Drop with a deterministic puzzle engine, responsive touch controls, fast replay loop, local persistence, and non-blocking service integrations.

**Architecture:** Use a hybrid layered structure. Keep deterministic rules in `src/engine`, app-facing runtime state in `src/store`, tactile interaction and rendering in `src/components` and `src/features/game`, and persistence, analytics, ads, and remote config in `src/services`. The implementation sequence prioritizes playable feel first, then result flow and persistence, then launch services.

**Tech Stack:** Expo, React Native, TypeScript, Zustand, react-native-reanimated, react-native-gesture-handler, Jest with `jest-expo`, React Native Testing Library

---

## File Structure

### App Shell

- `package.json`
  - project scripts and dependencies
- `app.json`
  - Expo app metadata
- `babel.config.js`
  - Reanimated and Expo Babel config
- `tsconfig.json`
  - TypeScript settings
- `.gitignore`
  - ignore Expo, node_modules, coverage, and `.superpowers`
- `App.tsx`
  - top-level app entry, providers, and the game screen mount

### Engine

- `src/engine/types.ts`
  - board, tile, queue, phase, turn result, and effect event types
- `src/engine/constants.ts`
  - board size, combo multipliers, spawn defaults
- `src/engine/board.ts`
  - board creation and read/write helpers
- `src/engine/spawn.ts`
  - queue generation and weighted spawn logic
- `src/engine/drop.ts`
  - column landing resolution
- `src/engine/merge.ts`
  - merge detection and chain resolution
- `src/engine/score.ts`
  - score math and combo reward calculation
- `src/engine/runTurn.ts`
  - the deterministic turn pipeline

### Store and Features

- `src/store/gameStore.ts`
  - Zustand store, session phases, action orchestration
- `src/features/game/useGameActions.ts`
  - view-level action helpers that talk to the store
- `src/features/game/useGhostColumn.ts`
  - ghost preview calculation derived from store state

### UI

- `src/components/HUD.tsx`
  - score, best, pause, next queue
- `src/components/Board.tsx`
  - grid and placed tiles
- `src/components/ActiveBlock.tsx`
  - active falling block and aim state
- `src/components/GameScreen.tsx`
  - screen composition
- `src/components/ResultModal.tsx`
  - game-over result UI and replay actions
- `src/components/FXLayer.tsx`
  - combo popup, merge pulse, shake triggers

### Services

- `src/services/storage.ts`
  - best-score/settings/session persistence
- `src/services/analytics.ts`
  - analytics adapter and event helpers
- `src/services/ads.ts`
  - rewarded-ad facade
- `src/services/remoteConfig.ts`
  - config loading with safe defaults
- `src/services/leaderboard.ts`
  - score submission facade

### Constants and Theme

- `src/constants/theme.ts`
  - colors and spacing
- `src/constants/tiles.ts`
  - tile number to style mapping

### Tests

- `src/engine/__tests__/board.test.ts`
- `src/engine/__tests__/drop.test.ts`
- `src/engine/__tests__/merge.test.ts`
- `src/engine/__tests__/runTurn.test.ts`
- `src/store/__tests__/gameStore.test.ts`
- `src/components/__tests__/GameScreen.test.tsx`
- `src/services/__tests__/storage.test.ts`
- `src/services/__tests__/remoteConfig.test.ts`

## Task 1: Scaffold the Expo Project and Tooling

**Files:**
- Create: `package.json`
- Create: `app.json`
- Create: `babel.config.js`
- Create: `tsconfig.json`
- Create: `.gitignore`
- Create: `App.tsx`

- [ ] **Step 1: Initialize Git and Expo app shell**

Run:

```bash
git init
npx create-expo-app@latest . --template blank-typescript
```

Expected:

```text
Initialized empty Git repository
✔ Downloaded and extracted project files
✔ Installed dependencies
```

- [ ] **Step 2: Replace `package.json` scripts with test-ready scripts**

```json
{
  "name": "numberdrop",
  "version": "1.0.0",
  "private": true,
  "main": "expo/AppEntry.js",
  "scripts": {
    "start": "expo start",
    "android": "expo run:android",
    "ios": "expo run:ios",
    "lint": "tsc --noEmit",
    "test": "jest",
    "test:watch": "jest --watch"
  }
}
```

- [ ] **Step 3: Install runtime and test dependencies**

Run:

```bash
npm install zustand react-native-reanimated react-native-gesture-handler
npm install expo-haptics @react-native-async-storage/async-storage
npm install -D jest jest-expo @types/jest @testing-library/react-native react-test-renderer
```

Expected:

```text
npm installed packages successfully
found 0 vulnerabilities
```

- [ ] **Step 4: Set TypeScript and Babel config**

`tsconfig.json`

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    },
    "types": ["jest"]
  }
}
```

`babel.config.js`

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: ["react-native-reanimated/plugin"],
  };
};
```

- [ ] **Step 5: Set `.gitignore` and minimal `App.tsx`**

`.gitignore`

```gitignore
node_modules
.expo
dist
coverage
.superpowers
```

`App.tsx`

```tsx
import { SafeAreaView, Text } from "react-native";

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Number Drop</Text>
    </SafeAreaView>
  );
}
```

- [ ] **Step 6: Run typecheck and app smoke test**

Run:

```bash
npm run lint
npm test
```

Expected:

```text
Found 0 errors
No test files found
```

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "chore: scaffold expo mobile project"
```

## Task 2: Define Engine Types, Constants, and Board Helpers

**Files:**
- Create: `src/engine/types.ts`
- Create: `src/engine/constants.ts`
- Create: `src/engine/board.ts`
- Test: `src/engine/__tests__/board.test.ts`

- [ ] **Step 1: Write the failing board test**

`src/engine/__tests__/board.test.ts`

```ts
import { describe, expect, it } from "@jest/globals";
import { BOARD_COLUMNS, BOARD_ROWS } from "@/engine/constants";
import { createEmptyBoard, getColumnHeight, setTileAt } from "@/engine/board";

describe("board helpers", () => {
  it("creates an empty 6x8 board", () => {
    const board = createEmptyBoard();

    expect(board.length).toBe(BOARD_ROWS);
    expect(board[0].length).toBe(BOARD_COLUMNS);
    expect(board.flat().every((cell) => cell === null)).toBe(true);
  });

  it("returns the height of a partially filled column", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 2, 2);
    setTileAt(board, 6, 2, 4);

    expect(getColumnHeight(board, 2)).toBe(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/engine/__tests__/board.test.ts
```

Expected:

```text
FAIL  src/engine/__tests__/board.test.ts
Cannot find module '@/engine/constants'
```

- [ ] **Step 3: Write engine types and helpers**

`src/engine/types.ts`

```ts
export type TileValue = number;
export type Cell = TileValue | null;
export type Board = Cell[][];
export type SessionPhase = "ready" | "spawning" | "aiming" | "dropping" | "resolving" | "refill" | "checkEnd" | "gameOver";

export type EffectEvent =
  | { type: "merge"; row: number; column: number; value: TileValue }
  | { type: "combo"; comboLevel: number }
  | { type: "spawn"; value: TileValue };
```

`src/engine/constants.ts`

```ts
export const BOARD_COLUMNS = 6;
export const BOARD_ROWS = 8;
export const PREVIEW_QUEUE_SIZE = 2;
export const COMBO_MULTIPLIERS = [1, 1.5, 2, 3] as const;
```

`src/engine/board.ts`

```ts
import { BOARD_COLUMNS, BOARD_ROWS } from "@/engine/constants";
import type { Board, TileValue } from "@/engine/types";

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () => Array.from({ length: BOARD_COLUMNS }, () => null));
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

export function setTileAt(board: Board, row: number, column: number, value: TileValue): void {
  board[row][column] = value;
}

export function getColumnHeight(board: Board, column: number): number {
  let count = 0;
  for (let row = BOARD_ROWS - 1; row >= 0; row -= 1) {
    if (board[row][column] !== null) {
      count += 1;
    }
  }
  return count;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
npm test -- src/engine/__tests__/board.test.ts
```

Expected:

```text
PASS  src/engine/__tests__/board.test.ts
2 passed
```

- [ ] **Step 5: Commit**

```bash
git add src/engine/constants.ts src/engine/types.ts src/engine/board.ts src/engine/__tests__/board.test.ts
git commit -m "feat: add engine board primitives"
```

## Task 3: Implement Queue Generation and Column Landing

**Files:**
- Create: `src/engine/spawn.ts`
- Create: `src/engine/drop.ts`
- Test: `src/engine/__tests__/drop.test.ts`

- [ ] **Step 1: Write the failing drop test**

`src/engine/__tests__/drop.test.ts`

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/engine/__tests__/drop.test.ts
```

Expected:

```text
FAIL  src/engine/__tests__/drop.test.ts
Cannot find module '@/engine/drop'
```

- [ ] **Step 3: Write minimal queue and landing implementation**

`src/engine/spawn.ts`

```ts
import { PREVIEW_QUEUE_SIZE } from "@/engine/constants";
import type { TileValue } from "@/engine/types";

export type RandomSource = () => number;

export function pickSpawnValue(random: RandomSource): TileValue {
  const roll = random();
  if (roll < 0.55) return 2;
  if (roll < 0.85) return 4;
  return 8;
}

export function createSpawnQueue(random: RandomSource): TileValue[] {
  return Array.from({ length: PREVIEW_QUEUE_SIZE }, () => pickSpawnValue(random));
}
```

`src/engine/drop.ts`

```ts
import { BOARD_ROWS } from "@/engine/constants";
import type { Board } from "@/engine/types";

export function resolveDropRow(board: Board, column: number): number | null {
  for (let row = BOARD_ROWS - 1; row >= 0; row -= 1) {
    if (board[row][column] === null) {
      return row;
    }
  }
  return null;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
npm test -- src/engine/__tests__/drop.test.ts
```

Expected:

```text
PASS  src/engine/__tests__/drop.test.ts
4 passed
```

- [ ] **Step 5: Commit**

```bash
git add src/engine/spawn.ts src/engine/drop.ts src/engine/__tests__/drop.test.ts
git commit -m "feat: add spawn queue and column landing"
```

## Task 4: Implement Merge Resolution and Score Math

**Files:**
- Create: `src/engine/merge.ts`
- Create: `src/engine/score.ts`
- Test: `src/engine/__tests__/merge.test.ts`

- [ ] **Step 1: Write the failing merge test**

`src/engine/__tests__/merge.test.ts`

```ts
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
    expect(result.comboLevel).toBe(1);
  });

  it("scores a combo merge using the combo multiplier", () => {
    expect(getScoreForMerge(8, 2)).toBe(12);
    expect(getScoreForMerge(16, 3)).toBe(32);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/engine/__tests__/merge.test.ts
```

Expected:

```text
FAIL  src/engine/__tests__/merge.test.ts
Cannot find module '@/engine/merge'
```

- [ ] **Step 3: Write minimal merge and score implementation**

`src/engine/score.ts`

```ts
import { COMBO_MULTIPLIERS } from "@/engine/constants";
import type { TileValue } from "@/engine/types";

export function getScoreForMerge(value: TileValue, comboLevel: number): number {
  const index = Math.max(0, Math.min(comboLevel - 1, COMBO_MULTIPLIERS.length - 1));
  return Math.round(value * COMBO_MULTIPLIERS[index]);
}
```

`src/engine/merge.ts`

```ts
import { cloneBoard } from "@/engine/board";
import { BOARD_COLUMNS, BOARD_ROWS } from "@/engine/constants";
import type { Board, EffectEvent, TileValue } from "@/engine/types";

export type MergeResolution = {
  board: Board;
  comboLevel: number;
  mergedValues: TileValue[];
  effects: EffectEvent[];
};

export function resolveMerges(board: Board): MergeResolution {
  const nextBoard = cloneBoard(board);
  const mergedValues: TileValue[] = [];
  const effects: EffectEvent[] = [];

  for (let column = 0; column < BOARD_COLUMNS; column += 1) {
    for (let row = BOARD_ROWS - 1; row > 0; row -= 1) {
      const current = nextBoard[row][column];
      const above = nextBoard[row - 1][column];

      if (current !== null && current === above) {
        const merged = (current * 2) as TileValue;
        nextBoard[row][column] = merged;
        nextBoard[row - 1][column] = null;
        mergedValues.push(merged);
        effects.push({ type: "merge", row, column, value: merged });
      }
    }
  }

  return {
    board: nextBoard,
    comboLevel: mergedValues.length > 0 ? 1 : 0,
    mergedValues,
    effects,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
npm test -- src/engine/__tests__/merge.test.ts
```

Expected:

```text
PASS  src/engine/__tests__/merge.test.ts
2 passed
```

- [ ] **Step 5: Commit**

```bash
git add src/engine/merge.ts src/engine/score.ts src/engine/__tests__/merge.test.ts
git commit -m "feat: add merge and score primitives"
```

## Task 5: Implement the Deterministic Turn Pipeline

**Files:**
- Create: `src/engine/runTurn.ts`
- Modify: `src/engine/types.ts`
- Test: `src/engine/__tests__/runTurn.test.ts`

- [ ] **Step 1: Write the failing turn test**

`src/engine/__tests__/runTurn.test.ts`

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/engine/__tests__/runTurn.test.ts
```

Expected:

```text
FAIL  src/engine/__tests__/runTurn.test.ts
Cannot find module '@/engine/runTurn'
```

- [ ] **Step 3: Add turn input and output types**

Append to `src/engine/types.ts`

```ts
export type TurnInput = {
  board: Board;
  column: number;
  currentBlock: TileValue;
  nextQueue: [TileValue, ...TileValue[]];
  random: () => number;
};

export type TurnResult = {
  board: Board;
  scoreDelta: number;
  comboLevel: number;
  currentBlock: TileValue;
  nextQueue: [TileValue, ...TileValue[]];
  effects: EffectEvent[];
  gameOver: boolean;
  invalidMove: boolean;
};
```

- [ ] **Step 4: Write minimal `runTurn` implementation**

`src/engine/runTurn.ts`

```ts
import { cloneBoard } from "@/engine/board";
import { resolveDropRow } from "@/engine/drop";
import { resolveMerges } from "@/engine/merge";
import { getScoreForMerge } from "@/engine/score";
import { pickSpawnValue } from "@/engine/spawn";
import type { TurnInput, TurnResult } from "@/engine/types";

export function runTurn(input: TurnInput): TurnResult {
  if (input.column < 0 || input.column >= input.board[0].length) {
    throw new RangeError("column out of range");
  }

  const nextBoard = cloneBoard(input.board);
  const row = resolveDropRow(nextBoard, input.column);

  if (row === null) {
    const hasAnyLegalMove = nextBoard[0].some((_, column) => resolveDropRow(nextBoard, column) !== null);

    return {
      board: nextBoard,
      scoreDelta: 0,
      comboLevel: 0,
      currentBlock: input.currentBlock,
      nextQueue: input.nextQueue,
      effects: [],
      gameOver: !hasAnyLegalMove,
      invalidMove: hasAnyLegalMove,
    };
  }

  nextBoard[row][input.column] = input.currentBlock;
  const mergeResult = resolveMerges(nextBoard);
  const scoreDelta = mergeResult.mergedValues.reduce(
    (sum, value) => sum + getScoreForMerge(value, Math.max(1, mergeResult.comboLevel)),
    0,
  );

  const [nextCurrent, ...remainingQueue] = input.nextQueue;
  const replenishedQueue = [...remainingQueue, pickSpawnValue(input.random)];

  return {
    board: mergeResult.board,
    scoreDelta,
    comboLevel: mergeResult.comboLevel,
    currentBlock: nextCurrent,
    nextQueue: replenishedQueue as [TileValue, ...TileValue[]],
    effects: mergeResult.effects,
    gameOver: false,
    invalidMove: false,
  };
}
```

- [ ] **Step 5: Run test to verify it passes**

Run:

```bash
npm test -- src/engine/__tests__/runTurn.test.ts
```

Expected:

```text
PASS  src/engine/__tests__/runTurn.test.ts
1 passed
```

- [ ] **Step 6: Commit**

```bash
git add src/engine/types.ts src/engine/runTurn.ts src/engine/__tests__/runTurn.test.ts
git commit -m "feat: add deterministic turn pipeline"
```

## Task 6: Build the Session Store and Game Actions

**Files:**
- Create: `src/store/gameStore.ts`
- Create: `src/features/game/useGameActions.ts`
- Create: `src/features/game/useGhostColumn.ts`
- Test: `src/store/__tests__/gameStore.test.ts`

- [ ] **Step 1: Write the failing store test**

`src/store/__tests__/gameStore.test.ts`

```ts
import { describe, expect, it } from "@jest/globals";
import { useGameStore } from "@/store/gameStore";

describe("gameStore", () => {
  it("starts a run with current block, queue, and aiming phase", () => {
    useGameStore.getState().startRun();

    const state = useGameStore.getState();

    expect(state.phase).toBe("aiming");
    expect(state.currentBlock).not.toBeNull();
    expect(state.nextQueue).toHaveLength(2);
    expect(state.score).toBe(0);
  });

  it("commits a drop and adds score from the engine", () => {
    useGameStore.getState().startRun();
    useGameStore.getState().commitDrop(0);

    const state = useGameStore.getState();

    expect(state.phase === "aiming" || state.phase === "gameOver").toBe(true);
    expect(state.score).toBeGreaterThanOrEqual(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/store/__tests__/gameStore.test.ts
```

Expected:

```text
FAIL  src/store/__tests__/gameStore.test.ts
Cannot find module '@/store/gameStore'
```

- [ ] **Step 3: Implement the Zustand store**

`src/store/gameStore.ts`

```ts
import { create } from "zustand";
import { createEmptyBoard } from "@/engine/board";
import { createSpawnQueue, pickSpawnValue } from "@/engine/spawn";
import { runTurn } from "@/engine/runTurn";
import type { Board, SessionPhase, TileValue } from "@/engine/types";

type GameState = {
  board: Board;
  phase: SessionPhase;
  score: number;
  bestScore: number;
  currentBlock: TileValue | null;
  nextQueue: TileValue[];
  selectedColumn: number;
  startRun: () => void;
  setSelectedColumn: (column: number) => void;
  commitDrop: (column: number) => void;
  restart: () => void;
};

const random = () => Math.random();

export const useGameStore = create<GameState>((set, get) => ({
  board: createEmptyBoard(),
  phase: "ready",
  score: 0,
  bestScore: 0,
  currentBlock: null,
  nextQueue: [],
  selectedColumn: 0,
  startRun: () => {
    const queue = createSpawnQueue(random);
    set({
      board: createEmptyBoard(),
      phase: "aiming",
      score: 0,
      currentBlock: pickSpawnValue(random),
      nextQueue: queue,
      selectedColumn: 0,
    });
  },
  setSelectedColumn: (column) => set({ selectedColumn: column }),
  commitDrop: (column) => {
    const state = get();
    if (state.currentBlock === null || state.phase === "gameOver") return;

    const result = runTurn({
      board: state.board,
      column,
      currentBlock: state.currentBlock,
      nextQueue: state.nextQueue,
      random,
    });

    const score = state.score + result.scoreDelta;
    const bestScore = Math.max(state.bestScore, score);

    set({
      board: result.board,
      phase: result.gameOver ? "gameOver" : "aiming",
      score,
      bestScore,
      currentBlock: result.currentBlock,
      nextQueue: result.nextQueue,
      selectedColumn: column,
    });
  },
  restart: () => get().startRun(),
}));
```

- [ ] **Step 4: Add view helpers**

`src/features/game/useGameActions.ts`

```ts
import { useGameStore } from "@/store/gameStore";

export function useGameActions() {
  const startRun = useGameStore((state) => state.startRun);
  const restart = useGameStore((state) => state.restart);
  const commitDrop = useGameStore((state) => state.commitDrop);
  const setSelectedColumn = useGameStore((state) => state.setSelectedColumn);

  return { startRun, restart, commitDrop, setSelectedColumn };
}
```

`src/features/game/useGhostColumn.ts`

```ts
import { resolveDropRow } from "@/engine/drop";
import { useGameStore } from "@/store/gameStore";

export function useGhostColumn() {
  return useGameStore((state) => ({
    column: state.selectedColumn,
    row: resolveDropRow(state.board, state.selectedColumn),
  }));
}
```

- [ ] **Step 5: Run test to verify it passes**

Run:

```bash
npm test -- src/store/__tests__/gameStore.test.ts
```

Expected:

```text
PASS  src/store/__tests__/gameStore.test.ts
2 passed
```

- [ ] **Step 6: Commit**

```bash
git add src/store/gameStore.ts src/features/game/useGameActions.ts src/features/game/useGhostColumn.ts src/store/__tests__/gameStore.test.ts
git commit -m "feat: add game session store"
```

## Task 7: Build the Main Game Screen and Core UI

**Files:**
- Create: `src/constants/theme.ts`
- Create: `src/constants/tiles.ts`
- Create: `src/components/HUD.tsx`
- Create: `src/components/Board.tsx`
- Create: `src/components/ActiveBlock.tsx`
- Create: `src/components/GameScreen.tsx`
- Modify: `App.tsx`
- Test: `src/components/__tests__/GameScreen.test.tsx`

- [ ] **Step 1: Write the failing UI test**

`src/components/__tests__/GameScreen.test.tsx`

```tsx
import { render, screen } from "@testing-library/react-native";
import { describe, expect, it } from "@jest/globals";
import { GameScreen } from "@/components/GameScreen";

describe("GameScreen", () => {
  it("renders score, best, and next queue labels", () => {
    render(<GameScreen />);

    expect(screen.getByText("Score")).toBeTruthy();
    expect(screen.getByText("Best")).toBeTruthy();
    expect(screen.getByText("Next")).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/components/__tests__/GameScreen.test.tsx
```

Expected:

```text
FAIL  src/components/__tests__/GameScreen.test.tsx
Cannot find module '@/components/GameScreen'
```

- [ ] **Step 3: Add theme constants and tile color mapping**

`src/constants/theme.ts`

```ts
export const theme = {
  colors: {
    background: "#FFF8ED",
    board: "#F2E7D7",
    text: "#45352B",
    accent: "#FFB86C",
    white: "#FFFFFF",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
  },
  radius: {
    md: 12,
    lg: 20,
  },
};
```

`src/constants/tiles.ts`

```ts
export const tileColors: Record<number, string> = {
  2: "#E8F5E9",
  4: "#FFF9C4",
  8: "#FFE0B2",
  16: "#FFCCBC",
  32: "#F8BBD0",
  64: "#CE93D8",
};
```

- [ ] **Step 4: Build the first-pass UI components**

`src/components/HUD.tsx`

```tsx
import { View, Text } from "react-native";
import { theme } from "@/constants/theme";
import { useGameStore } from "@/store/gameStore";

export function HUD() {
  const score = useGameStore((state) => state.score);
  const bestScore = useGameStore((state) => state.bestScore);
  const nextQueue = useGameStore((state) => state.nextQueue);

  return (
    <View style={{ padding: theme.spacing.md, gap: theme.spacing.sm }}>
      <Text>Score</Text>
      <Text>{score}</Text>
      <Text>Best</Text>
      <Text>{bestScore}</Text>
      <Text>Next</Text>
      <Text>{nextQueue.join(", ")}</Text>
    </View>
  );
}
```

`src/components/Board.tsx`

```tsx
import { View } from "react-native";
import { useGameStore } from "@/store/gameStore";
import { tileColors } from "@/constants/tiles";

export function Board() {
  const board = useGameStore((state) => state.board);

  return (
    <View accessibilityLabel="board">
      {board.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: "row" }}>
          {row.map((cell, columnIndex) => (
            <View
              key={`${rowIndex}-${columnIndex}`}
              style={{
                width: 48,
                height: 48,
                margin: 2,
                borderRadius: 12,
                backgroundColor: cell ? tileColors[cell] ?? "#DDD" : "#F8F2EA",
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
```

`src/components/ActiveBlock.tsx`

```tsx
import { Text, View } from "react-native";
import { useGameStore } from "@/store/gameStore";

export function ActiveBlock() {
  const currentBlock = useGameStore((state) => state.currentBlock);

  return (
    <View accessibilityLabel="active-block">
      <Text>{currentBlock ?? "-"}</Text>
    </View>
  );
}
```

`src/components/GameScreen.tsx`

```tsx
import { useEffect } from "react";
import { SafeAreaView, View } from "react-native";
import { HUD } from "@/components/HUD";
import { Board } from "@/components/Board";
import { ActiveBlock } from "@/components/ActiveBlock";
import { useGameActions } from "@/features/game/useGameActions";

export function GameScreen() {
  const { startRun } = useGameActions();

  useEffect(() => {
    startRun();
  }, [startRun]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <HUD />
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 16 }}>
        <ActiveBlock />
        <Board />
      </View>
    </SafeAreaView>
  );
}
```

`App.tsx`

```tsx
import { GameScreen } from "@/components/GameScreen";

export default function App() {
  return <GameScreen />;
}
```

- [ ] **Step 5: Run test to verify it passes**

Run:

```bash
npm test -- src/components/__tests__/GameScreen.test.tsx
```

Expected:

```text
PASS  src/components/__tests__/GameScreen.test.tsx
1 passed
```

- [ ] **Step 6: Commit**

```bash
git add App.tsx src/constants/theme.ts src/constants/tiles.ts src/components/HUD.tsx src/components/Board.tsx src/components/ActiveBlock.tsx src/components/GameScreen.tsx src/components/__tests__/GameScreen.test.tsx
git commit -m "feat: add core game screen UI"
```

## Task 8: Add Hybrid Input and Ghost Preview

**Files:**
- Modify: `src/components/Board.tsx`
- Modify: `src/components/ActiveBlock.tsx`
- Modify: `src/components/GameScreen.tsx`
- Modify: `src/features/game/useGhostColumn.ts`

- [ ] **Step 1: Write a failing interaction test**

Append to `src/components/__tests__/GameScreen.test.tsx`

```tsx
import { fireEvent } from "@testing-library/react-native";

it("updates the selected column when a column is pressed", () => {
  const { getAllByA11yLabel, getByText } = render(<GameScreen />);
  const columns = getAllByA11yLabel("column-hit-area");

  fireEvent.press(columns[3]);

  expect(getByText("Column 3")).toBeTruthy();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/components/__tests__/GameScreen.test.tsx
```

Expected:

```text
FAIL  src/components/__tests__/GameScreen.test.tsx
Unable to find an element with accessibilityLabel: column-hit-area
```

- [ ] **Step 3: Add selectable column hit areas and ghost copy**

Replace `src/features/game/useGhostColumn.ts`

```ts
import { resolveDropRow } from "@/engine/drop";
import { useGameStore } from "@/store/gameStore";

export function useGhostColumn() {
  return useGameStore((state) => {
    const row = resolveDropRow(state.board, state.selectedColumn);
    return {
      column: state.selectedColumn,
      row,
      label: `Column ${state.selectedColumn}`,
    };
  });
}
```

Replace `src/components/Board.tsx`

```tsx
import { Pressable, Text, View } from "react-native";
import { useGameStore } from "@/store/gameStore";
import { tileColors } from "@/constants/tiles";
import { useGhostColumn } from "@/features/game/useGhostColumn";

export function Board() {
  const board = useGameStore((state) => state.board);
  const setSelectedColumn = useGameStore((state) => state.setSelectedColumn);
  const { label } = useGhostColumn();

  return (
    <View accessibilityLabel="board">
      <Text>{label}</Text>
      <View style={{ flexDirection: "row", justifyContent: "center" }}>
        {Array.from({ length: 6 }, (_, column) => (
          <Pressable
            key={column}
            accessibilityLabel="column-hit-area"
            onPress={() => setSelectedColumn(column)}
            style={{ width: 52 }}
          />
        ))}
      </View>
      {board.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: "row" }}>
          {row.map((cell, columnIndex) => (
            <View
              key={`${rowIndex}-${columnIndex}`}
              style={{
                width: 48,
                height: 48,
                margin: 2,
                borderRadius: 12,
                backgroundColor: cell ? tileColors[cell] ?? "#DDD" : "#F8F2EA",
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
```

Replace `src/components/ActiveBlock.tsx`

```tsx
import { Pressable, Text, View } from "react-native";
import { useGameStore } from "@/store/gameStore";

export function ActiveBlock() {
  const currentBlock = useGameStore((state) => state.currentBlock);
  const selectedColumn = useGameStore((state) => state.selectedColumn);
  const commitDrop = useGameStore((state) => state.commitDrop);

  return (
    <View accessibilityLabel="active-block">
      <Text>{currentBlock ?? "-"}</Text>
      <Pressable onPress={() => commitDrop(selectedColumn)}>
        <Text>Drop</Text>
      </Pressable>
    </View>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
npm test -- src/components/__tests__/GameScreen.test.tsx
```

Expected:

```text
PASS  src/components/__tests__/GameScreen.test.tsx
2 passed
```

- [ ] **Step 5: Commit**

```bash
git add src/components/Board.tsx src/components/ActiveBlock.tsx src/features/game/useGhostColumn.ts src/components/__tests__/GameScreen.test.tsx
git commit -m "feat: add tap-based aiming interactions"
```

## Task 9: Add FX Layer, Result Modal, and Fast Restart

**Files:**
- Create: `src/components/FXLayer.tsx`
- Create: `src/components/ResultModal.tsx`
- Modify: `src/components/GameScreen.tsx`
- Modify: `src/store/gameStore.ts`

- [ ] **Step 1: Write a failing result-flow test**

Append to `src/components/__tests__/GameScreen.test.tsx`

```tsx
import { useGameStore } from "@/store/gameStore";

it("shows the result modal when the game phase is gameOver", () => {
  useGameStore.setState({ phase: "gameOver", score: 120, bestScore: 150 });
  render(<GameScreen />);

  expect(screen.getByText("Try Again")).toBeTruthy();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/components/__tests__/GameScreen.test.tsx
```

Expected:

```text
FAIL  src/components/__tests__/GameScreen.test.tsx
Unable to find text: Try Again
```

- [ ] **Step 3: Add FX and result components**

`src/components/FXLayer.tsx`

```tsx
import { Text, View } from "react-native";
import { useGameStore } from "@/store/gameStore";

export function FXLayer() {
  const score = useGameStore((state) => state.score);

  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 16, right: 16 }}>
      <Text>{score > 0 ? "Combo Ready" : ""}</Text>
    </View>
  );
}
```

`src/components/ResultModal.tsx`

```tsx
import { Modal, Pressable, Text, View } from "react-native";
import { useGameStore } from "@/store/gameStore";

export function ResultModal() {
  const phase = useGameStore((state) => state.phase);
  const score = useGameStore((state) => state.score);
  const bestScore = useGameStore((state) => state.bestScore);
  const restart = useGameStore((state) => state.restart);

  return (
    <Modal visible={phase === "gameOver"} transparent animationType="fade">
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <View style={{ padding: 24, backgroundColor: "white", borderRadius: 24, gap: 12 }}>
          <Text>Run Over</Text>
          <Text>Score {score}</Text>
          <Text>Best {bestScore}</Text>
          <Pressable onPress={restart}>
            <Text>Try Again</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
```

Replace `src/components/GameScreen.tsx`

```tsx
import { useEffect } from "react";
import { SafeAreaView, View } from "react-native";
import { HUD } from "@/components/HUD";
import { Board } from "@/components/Board";
import { ActiveBlock } from "@/components/ActiveBlock";
import { FXLayer } from "@/components/FXLayer";
import { ResultModal } from "@/components/ResultModal";
import { useGameActions } from "@/features/game/useGameActions";

export function GameScreen() {
  const { startRun } = useGameActions();

  useEffect(() => {
    startRun();
  }, [startRun]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <HUD />
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 16 }}>
        <ActiveBlock />
        <Board />
      </View>
      <FXLayer />
      <ResultModal />
    </SafeAreaView>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
npm test -- src/components/__tests__/GameScreen.test.tsx
```

Expected:

```text
PASS  src/components/__tests__/GameScreen.test.tsx
3 passed
```

- [ ] **Step 5: Commit**

```bash
git add src/components/FXLayer.tsx src/components/ResultModal.tsx src/components/GameScreen.tsx src/components/__tests__/GameScreen.test.tsx
git commit -m "feat: add result flow and replay modal"
```

## Task 10: Persist Best Score and Settings Locally

**Files:**
- Create: `src/services/storage.ts`
- Test: `src/services/__tests__/storage.test.ts`
- Modify: `src/store/gameStore.ts`
- Modify: `src/components/GameScreen.tsx`

- [ ] **Step 1: Write the failing storage test**

`src/services/__tests__/storage.test.ts`

```ts
import { describe, expect, it } from "@jest/globals";
import { loadBestScore, saveBestScore } from "@/services/storage";

describe("storage", () => {
  it("saves and loads the best score", async () => {
    await saveBestScore(320);

    await expect(loadBestScore()).resolves.toBe(320);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/services/__tests__/storage.test.ts
```

Expected:

```text
FAIL  src/services/__tests__/storage.test.ts
Cannot find module '@/services/storage'
```

- [ ] **Step 3: Implement local storage facade**

`src/services/storage.ts`

```ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const BEST_SCORE_KEY = "numberdrop.best-score";

export async function saveBestScore(score: number): Promise<void> {
  await AsyncStorage.setItem(BEST_SCORE_KEY, String(score));
}

export async function loadBestScore(): Promise<number> {
  const raw = await AsyncStorage.getItem(BEST_SCORE_KEY);
  return raw ? Number(raw) : 0;
}
```

- [ ] **Step 4: Hydrate and persist best score in the store**

Append to `src/store/gameStore.ts`

```ts
import { loadBestScore, saveBestScore } from "@/services/storage";
```

Extend the `GameState` type in `src/store/gameStore.ts`

```ts
  hydrateBestScore: () => Promise<void>;
```

Add the new store action in `src/store/gameStore.ts`

```ts
  hydrateBestScore: async () => {
    const bestScore = await loadBestScore();
    set({ bestScore });
  },
```

Update the `commitDrop` persistence block in `src/store/gameStore.ts`

```ts
    const bestScore = Math.max(state.bestScore, score);
    if (bestScore > state.bestScore) {
      void saveBestScore(bestScore);
    }
```

Update `src/components/GameScreen.tsx` to hydrate stored best score on mount

```tsx
import { useEffect } from "react";
import { SafeAreaView, View } from "react-native";
import { HUD } from "@/components/HUD";
import { Board } from "@/components/Board";
import { ActiveBlock } from "@/components/ActiveBlock";
import { FXLayer } from "@/components/FXLayer";
import { ResultModal } from "@/components/ResultModal";
import { useGameActions } from "@/features/game/useGameActions";
import { useGameStore } from "@/store/gameStore";

export function GameScreen() {
  const { startRun } = useGameActions();
  const hydrateBestScore = useGameStore((state) => state.hydrateBestScore);

  useEffect(() => {
    void hydrateBestScore();
    startRun();
  }, [hydrateBestScore, startRun]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <HUD />
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 16 }}>
        <ActiveBlock />
        <Board />
      </View>
      <FXLayer />
      <ResultModal />
    </SafeAreaView>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

Run:

```bash
npm test -- src/services/__tests__/storage.test.ts
```

Expected:

```text
PASS  src/services/__tests__/storage.test.ts
1 passed
```

- [ ] **Step 6: Commit**

```bash
git add src/services/storage.ts src/services/__tests__/storage.test.ts src/store/gameStore.ts src/components/GameScreen.tsx
git commit -m "feat: persist best score locally"
```

## Task 11: Add Remote Config and Safe Defaults

**Files:**
- Create: `src/services/remoteConfig.ts`
- Test: `src/services/__tests__/remoteConfig.test.ts`
- Modify: `src/engine/spawn.ts`

- [ ] **Step 1: Write the failing remote-config test**

`src/services/__tests__/remoteConfig.test.ts`

```ts
import { describe, expect, it } from "@jest/globals";
import { getRemoteBalanceConfig } from "@/services/remoteConfig";

describe("remoteConfig", () => {
  it("returns bundled defaults when remote fetch is unavailable", async () => {
    await expect(getRemoteBalanceConfig(async () => null)).resolves.toEqual({
      spawnWeights: { 2: 0.55, 4: 0.3, 8: 0.15 },
      allowContinue: true,
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/services/__tests__/remoteConfig.test.ts
```

Expected:

```text
FAIL  src/services/__tests__/remoteConfig.test.ts
Cannot find module '@/services/remoteConfig'
```

- [ ] **Step 3: Implement remote config fallback**

`src/services/remoteConfig.ts`

```ts
export type BalanceConfig = {
  spawnWeights: Record<2 | 4 | 8, number>;
  allowContinue: boolean;
};

export const defaultBalanceConfig: BalanceConfig = {
  spawnWeights: { 2: 0.55, 4: 0.3, 8: 0.15 },
  allowContinue: true,
};

export async function getRemoteBalanceConfig(
  fetcher: () => Promise<BalanceConfig | null>,
): Promise<BalanceConfig> {
  const result = await fetcher();
  return result ?? defaultBalanceConfig;
}
```

- [ ] **Step 4: Refactor spawn picking to accept weights**

Replace `src/engine/spawn.ts`

```ts
import { PREVIEW_QUEUE_SIZE } from "@/engine/constants";
import type { TileValue } from "@/engine/types";

export type RandomSource = () => number;
export type SpawnWeights = { 2: number; 4: number; 8: number };

export function pickSpawnValue(random: RandomSource, weights: SpawnWeights = { 2: 0.55, 4: 0.3, 8: 0.15 }): TileValue {
  const roll = random();
  if (roll < weights[2]) return 2;
  if (roll < weights[2] + weights[4]) return 4;
  return 8;
}

export function createSpawnQueue(random: RandomSource, weights?: SpawnWeights): TileValue[] {
  return Array.from({ length: PREVIEW_QUEUE_SIZE }, () => pickSpawnValue(random, weights));
}
```

- [ ] **Step 5: Run test to verify it passes**

Run:

```bash
npm test -- src/services/__tests__/remoteConfig.test.ts src/engine/__tests__/drop.test.ts
```

Expected:

```text
PASS  src/services/__tests__/remoteConfig.test.ts
PASS  src/engine/__tests__/drop.test.ts
```

- [ ] **Step 6: Commit**

```bash
git add src/services/remoteConfig.ts src/services/__tests__/remoteConfig.test.ts src/engine/spawn.ts
git commit -m "feat: add remote config defaults for balance tuning"
```

## Task 12: Add Analytics, Leaderboard, and Rewarded-Continue Facades

**Files:**
- Create: `src/services/analytics.ts`
- Create: `src/services/leaderboard.ts`
- Create: `src/services/ads.ts`
- Modify: `src/store/gameStore.ts`

- [ ] **Step 1: Write a failing service integration test**

Append to `src/store/__tests__/gameStore.test.ts`

```ts
it("stays in gameOver when rewarded continue is unavailable", async () => {
  useGameStore.setState({ phase: "gameOver", score: 50 });

  await useGameStore.getState().continueRun();

  expect(useGameStore.getState().phase).toBe("gameOver");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- src/store/__tests__/gameStore.test.ts
```

Expected:

```text
FAIL  src/store/__tests__/gameStore.test.ts
Property 'continueRun' does not exist
```

- [ ] **Step 3: Add service facades**

`src/services/analytics.ts`

```ts
export type AnalyticsEvent =
  | "run_started"
  | "run_ended"
  | "highest_tile_reached"
  | "combo_peak"
  | "continue_used"
  | "session_duration"
  | "reward_ad_claimed"
  | "restart_tapped";

export async function trackEvent(event: AnalyticsEvent, payload: Record<string, unknown> = {}): Promise<void> {
  console.log("analytics", event, payload);
}
```

`src/services/leaderboard.ts`

```ts
export async function submitScore(score: number): Promise<void> {
  console.log("leaderboard", score);
}
```

`src/services/ads.ts`

```ts
export async function showRewardedContinue(): Promise<boolean> {
  return false;
}
```

- [ ] **Step 4: Extend the store with non-blocking service hooks**

Append to `src/store/gameStore.ts`

```ts
import { showRewardedContinue } from "@/services/ads";
import { trackEvent } from "@/services/analytics";
import { submitScore } from "@/services/leaderboard";
```

Extend the `GameState` type in `src/store/gameStore.ts`

```ts
  continueRun: () => Promise<void>;
```

Add the store action in `src/store/gameStore.ts`

```ts
  continueRun: async () => {
    const rewarded = await showRewardedContinue();
    if (!rewarded) {
      return;
    }

    const state = get();
    await trackEvent("continue_used", { score: state.score });
    set({ phase: "aiming" });
  },
```

Append these non-blocking calls inside `commitDrop`

```ts
    if (result.gameOver) {
      void trackEvent("run_ended", { score, bestScore });
      void submitScore(score);
    }
```

- [ ] **Step 5: Run test to verify it passes**

Run:

```bash
npm test -- src/store/__tests__/gameStore.test.ts
```

Expected:

```text
PASS  src/store/__tests__/gameStore.test.ts
3 passed
```

- [ ] **Step 6: Commit**

```bash
git add src/services/analytics.ts src/services/leaderboard.ts src/services/ads.ts src/store/gameStore.ts src/store/__tests__/gameStore.test.ts
git commit -m "feat: add launch service facades"
```

## Task 13: Tighten Engine Tests and Full Regression Run

**Files:**
- Modify: `src/engine/__tests__/merge.test.ts`
- Modify: `src/engine/__tests__/runTurn.test.ts`
- Modify: `src/components/__tests__/GameScreen.test.tsx`
- Modify: `src/store/__tests__/gameStore.test.ts`

- [ ] **Step 1: Add regression cases for chain merge and invalid/full-column handling**

Append to `src/engine/__tests__/merge.test.ts`

```ts
it("merges multiple columns in a single resolve pass", () => {
  const board = createEmptyBoard();
  setTileAt(board, 6, 0, 2);
  setTileAt(board, 7, 0, 2);
  setTileAt(board, 6, 1, 4);
  setTileAt(board, 7, 1, 4);

  const result = resolveMerges(board);

  expect(result.mergedValues).toEqual([4, 8]);
});
```

Append to `src/engine/__tests__/runTurn.test.ts`

```ts
it("rejects a full selected column without ending the run when another column is open", () => {
  const board = createEmptyBoard();
  for (let row = 0; row < 8; row += 1) {
    board[row][0] = 2;
  }

  const result = runTurn({
    board,
    column: 0,
    currentBlock: 2,
    nextQueue: [4, 8],
    random: () => 0.2,
  });

  expect(result.gameOver).toBe(false);
  expect(result.invalidMove).toBe(true);
  expect(result.scoreDelta).toBe(0);
});

it("throws when the requested column is out of range", () => {
  const board = createEmptyBoard();

  expect(() =>
    runTurn({
      board,
      column: 99,
      currentBlock: 2,
      nextQueue: [4, 8],
      random: () => 0.2,
    }),
  ).toThrow("column out of range");
});
```

- [ ] **Step 2: Run targeted tests**

Run:

```bash
npm test -- src/engine/__tests__/merge.test.ts src/engine/__tests__/runTurn.test.ts
```

Expected:

```text
PASS  src/engine/__tests__/merge.test.ts
PASS  src/engine/__tests__/runTurn.test.ts
```

- [ ] **Step 3: Run the full suite and typecheck**

Run:

```bash
npm run lint
npm test
```

Expected:

```text
Found 0 errors
All test files passed
```

- [ ] **Step 4: Launch the app locally for a manual feel check**

Run:

```bash
npm run start
```

Expected:

```text
Starting project at ...
› Metro waiting on exp://...
```

Manual checks:

- a run starts immediately
- selecting a column updates the ghost label
- tapping Drop places the tile without delay
- replay from game over returns to aiming quickly
- no service failure blocks gameplay

- [ ] **Step 5: Commit**

```bash
git add src/engine/__tests__/merge.test.ts src/engine/__tests__/runTurn.test.ts src/components/__tests__/GameScreen.test.tsx src/store/__tests__/gameStore.test.ts
git commit -m "test: add regression coverage for launch loop"
```

## Self-Review

### Spec coverage

- Product goal and tactile-first priority: Tasks 6 through 9 cover immediate run start, aim, drop, result flow, and replay.
- Deterministic engine and module boundaries: Tasks 2 through 5 define and test `src/engine`.
- Queue, board size, and scoring model: Tasks 2 through 5 implement them directly.
- Single-screen mobile UI and bright casual theme: Tasks 7 and 8 cover screen composition and tile theme.
- Local persistence: Task 10.
- Remote config and launch services: Tasks 11 and 12.
- Error-handling expectation that services must not block gameplay: Task 12 and Task 13 manual checks.

No spec sections are currently uncovered.

### Placeholder scan

- No `TBD`, `TODO`, or "implement later" markers remain.
- Each code-changing step includes code blocks.
- Each test step includes exact commands.

### Type consistency

- Engine phases use the same `SessionPhase` names throughout.
- Queue size is consistently `2`.
- `pickSpawnValue`, `createSpawnQueue`, `runTurn`, `hydrateBestScore`, and `continueRun` signatures are referenced consistently across tasks.
