# Luxury Arcade Vault Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the first approved `Luxury Arcade Vault` direction to the existing Number Drop mobile game without changing gameplay, board sizing, or interaction behavior.

**Architecture:** Preserve the current optimized `GameScreen -> HUD -> Board -> overlays` flow. Extract reusable visual primitives and game UI subcomponents so the new brand skin can be applied consistently while keeping board layout math and gesture code stable.

**Tech Stack:** Expo SDK 54, React Native 0.81, TypeScript, Zustand, Jest, `@testing-library/react-native`.

---

## Design Constraints

- Keep every screen inside the mobile viewport. The 6x8 board remains the dominant gameplay area.
- Do not add mockup/explanatory text to the UI. Only player-facing game messages are allowed.
- Do not redesign mechanics, state shape, scoring, drop behavior, power tiles, or audio.
- Prefer component extraction and style-token replacement over large rewrites.
- Preserve accessibility labels relied on by tests: `Start game`, `Restart`, `Help`, `Drop`, `Try Again`, and `Close help`.
- Keep compact layout behavior for small phones.

## File Structure

- Create `src/constants/brand.ts`: Luxury Arcade Vault color, shadow, glow, border, and typography-role tokens.
- Modify `src/constants/theme.ts`: keep existing theme API, point values toward the new brand where safe.
- Create `src/components/ui/VaultPanel.tsx`: reusable dark bronze panel shell.
- Create `src/components/ui/VaultButton.tsx`: reusable gold/cyan pressable button styles.
- Create `src/components/ui/VaultStat.tsx`: reusable score/stat display with tabular numbers.
- Create or replace `assets/images/numberdrop-logo.png`: app/logo mark used in HUD and start overlay.
- Create or replace `assets/images/numberdrop-splash.png`: portrait launch splash using the approved vault direction.
- Create or replace `assets/images/numberdrop-arena-bg.png`: reusable atmospheric background behind live gameplay.
- Modify `src/constants/tiles.ts`: tune tile palette to gold/amber/cyan luxury arcade values.
- Modify `src/components/HUD.tsx`: split visual pieces internally and apply `VaultStat`, queue chips, reactor treatment.
- Modify `src/components/Board.tsx`: keep sizing/gesture logic intact; update frame, cell, selected column, timer, drop tile visuals.
- Create `src/components/StartOverlay.tsx`: extract current coach card from `GameScreen.tsx`.
- Create `src/components/CountdownOverlay.tsx`: extract current countdown overlay from `GameScreen.tsx`.
- Modify `src/components/GameScreen.tsx`: compose extracted overlays, keep store hooks and flow unchanged.
- Modify `src/components/HowToPlaySheet.tsx`: apply vault bottom-sheet styling without changing content flow.
- Modify `src/components/ResultModal.tsx`: apply vault result-card styling without changing restart flow.
- Modify tests under `src/components/__tests__/` and `App.test.tsx` only when user-facing copy intentionally changes.

---

### Task 1: Lock Brand Tokens

**Files:**
- Create: `src/constants/brand.ts`
- Modify: `src/constants/theme.ts`
- Test: `npm run lint`

- [ ] **Step 1: Create `brand.ts` with the approved direction**

```ts
export const brand = {
  colors: {
    obsidian: "#050404",
    vaultBlack: "#0b0908",
    bronzePanel: "rgba(42, 27, 18, 0.9)",
    bronzePanelSoft: "rgba(31, 21, 16, 0.78)",
    gold: "#f2b84b",
    goldSoft: "#ffd681",
    amber: "#ff9f2e",
    amberDeep: "#b85f1e",
    cyan: "#4ee6ff",
    cyanSoft: "#baf6ff",
    cream: "#fff2d2",
    mutedCream: "#c9aa7b",
    danger: "#ff7b4f",
    success: "#8fffd2",
  },
  radius: {
    panel: 24,
    card: 18,
    tile: 12,
    pill: 999,
  },
  shadow: {
    panel: "#120804",
    gold: "#ff9f2e",
    cyan: "#4ee6ff",
  },
} as const;
```

- [ ] **Step 2: Keep `theme.ts` imports stable**

Update `src/constants/theme.ts` to import `brand` and map the existing `theme.colors.*` names to Luxury Arcade Vault values. Keep every existing key so current components continue compiling.

Expected key preservation:

```ts
import { brand } from "@/constants/brand";

export const theme = {
  colors: {
    background: brand.colors.obsidian,
    backgroundAlt: brand.colors.vaultBlack,
    backgroundGlow: brand.colors.amber,
    panel: brand.colors.bronzePanel,
    panelMuted: brand.colors.bronzePanelSoft,
    panelStrong: "rgba(75, 43, 22, 0.92)",
    textPrimary: brand.colors.cream,
    textSecondary: brand.colors.goldSoft,
    textMuted: brand.colors.mutedCream,
    textOnAccent: "#1a0f06",
    accent: brand.colors.gold,
    accentStrong: brand.colors.amber,
    accentSoft: brand.colors.goldSoft,
    accentCool: brand.colors.cyan,
    emptyTile: "rgba(255, 214, 129, 0.055)",
    ghost: brand.colors.cyan,
    border: "rgba(255, 214, 129, 0.22)",
    shadow: brand.colors.obsidian,
    success: brand.colors.success,
    danger: brand.colors.danger,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 18,
    xl: 28,
    pill: 999,
  },
} as const;
```

- [ ] **Step 3: Run type check**

Run: `npm run lint`

Expected: TypeScript completes with no errors.

- [ ] **Step 4: Commit**

```bash
git add src/constants/brand.ts src/constants/theme.ts
git commit -m "style: add luxury arcade brand tokens"
```

---

### Task 2: Extract Reusable Vault UI Primitives

**Files:**
- Modify: `assets/images/numberdrop-logo.png`
- Modify: `assets/images/numberdrop-splash.png`
- Modify: `assets/images/numberdrop-arena-bg.png`
- Modify: `app.json`
- Test: manual asset sanity check

- [ ] **Step 1: Decide what becomes an image asset**

Only these visual pieces should be bitmap assets:

- Logo/app icon style mark: `assets/images/numberdrop-logo.png`
- Portrait launch screen artwork: `assets/images/numberdrop-splash.png`
- Gameplay atmosphere/background: `assets/images/numberdrop-arena-bg.png`

Do not convert gameplay UI to images. HUD cards, buttons, tile cells, score labels, queue chips, board frame, help sheet, and result modal must remain React Native components so they stay responsive and testable.

- [ ] **Step 2: Generate or export the logo asset**

Create a square PNG at `assets/images/numberdrop-logo.png`.

Required visual:

- Falling cube column.
- Hidden `N`/`D` or downward-stack silhouette.
- Obsidian background.
- Burnished gold primary cube energy.
- Small cyan accent.
- No long text inside the image.

Manual check:

- It remains readable at 32x32 in the HUD.
- It remains polished at 96x96 in the start overlay.

- [ ] **Step 3: Generate or export the arena background**

Create a portrait-friendly PNG at `assets/images/numberdrop-arena-bg.png`.

Required visual:

- Dark vault doorway or arcade chamber.
- Subtle center lighting behind the board area.
- Low-contrast edges so UI text stays readable.
- No visible instructional words.
- No fake buttons, score labels, or board UI in the background.

Manual check:

- Main board and HUD text remain readable over it with the existing `scrim`.
- Cropping with `resizeMode="cover"` does not cut off important content.

- [ ] **Step 4: Generate or export the splash asset**

Create a portrait PNG at `assets/images/numberdrop-splash.png`.

Required visual:

- Centered logo or falling cube stack.
- Text may be limited to the player-facing brand name `Number Drop` or current app name `Digitfall 4096`.
- Tagline may be limited to `Merge fast. Beat the clock.`
- Leave safe empty space near top and bottom for device cropping.

- [ ] **Step 5: Verify `app.json` references still point to real files**

Keep these references valid:

```json
"web": {
  "favicon": "./assets/images/numberdrop-logo.png"
},
"expo-splash-screen": {
  "image": "./assets/images/numberdrop-splash.png"
}
```

If the app name is intentionally changed later from `Digitfall 4096` to `Number Drop`, update `app.json`, component copy, and tests together in a separate task.

- [ ] **Step 6: Run asset file check**

Run: `Test-Path assets/images/numberdrop-logo.png; Test-Path assets/images/numberdrop-splash.png; Test-Path assets/images/numberdrop-arena-bg.png`

Expected: all three commands print `True`.

- [ ] **Step 7: Commit**

```bash
git add assets/images/numberdrop-logo.png assets/images/numberdrop-splash.png assets/images/numberdrop-arena-bg.png app.json
git commit -m "style: refresh luxury arcade image assets"
```

---

### Task 3: Extract Reusable Vault UI Primitives

**Files:**
- Create: `src/components/ui/VaultPanel.tsx`
- Create: `src/components/ui/VaultButton.tsx`
- Create: `src/components/ui/VaultStat.tsx`
- Test: `npm run lint`

- [ ] **Step 1: Add `VaultPanel`**

Create a small wrapper component for shared dark-metal panels. It should accept `children`, optional `style`, and optional `compact`.

Implementation shape:

```tsx
import type { PropsWithChildren } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { theme } from "@/constants/theme";

type VaultPanelProps = PropsWithChildren<{
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}>;

export function VaultPanel({ children, compact = false, style }: VaultPanelProps) {
  return <View style={[styles.panel, compact ? styles.compact : null, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.2)",
    backgroundColor: theme.colors.panel,
    shadowColor: theme.colors.shadow,
    shadowOpacity: 0.42,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 28,
    elevation: 16,
  },
  compact: {
    borderRadius: theme.radius.lg,
  },
});
```

- [ ] **Step 2: Add `VaultButton`**

Create a button wrapper that preserves `accessibilityRole="button"` and accepts `label`, `accessibilityLabel`, `onPress`, and optional `compact`.

Required behavior: render a `Pressable`, not a custom gesture layer, so existing tests and accessibility behavior remain predictable.

- [ ] **Step 3: Add `VaultStat`**

Create a stat component with `label`, `value`, optional `tone`, and tabular numeric text. This replaces duplicated stat-card styling in HUD and ResultModal.

- [ ] **Step 4: Run type check**

Run: `npm run lint`

Expected: TypeScript completes with no errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/VaultPanel.tsx src/components/ui/VaultButton.tsx src/components/ui/VaultStat.tsx
git commit -m "refactor: add reusable vault ui primitives"
```

---

### Task 4: Apply Vault HUD Without Changing Layout Semantics

**Files:**
- Modify: `src/components/HUD.tsx`
- Test: `src/components/__tests__/HUD.test.tsx`
- Test: `src/components/__tests__/GameScreen.test.tsx`

- [ ] **Step 1: Preserve HUD public props**

Do not change `HUDProps`. Keep `score`, `bestScore`, `currentBlock`, `currentPowerTile`, `nextQueue`, `reactorEnergy`, `bestTile`, `compact`, `onOpenHelp`, and `onRestart`.

- [ ] **Step 2: Split HUD internals only**

Inside `HUD.tsx`, keep or extract local helpers:

```tsx
function QueueChip({ value }: { value: number }) {
  return (
    <View style={styles.queueChip}>
      <Text style={styles.queueValue}>{value}</Text>
    </View>
  );
}

function ReactorMeter({ value }: { value: number }) {
  const reactorPercent = `${Math.min(100, Math.round((value / REACTOR_ENERGY_MAX) * 100))}%` as `${number}%`;
  return (
    <View style={styles.reactorRow}>
      <Text style={styles.statLabel}>Reactor</Text>
      <View style={styles.reactorTrack}>
        <View style={[styles.reactorFill, { width: reactorPercent }]} />
      </View>
      <Text style={styles.reactorValue}>{`${value}/${REACTOR_ENERGY_MAX}`}</Text>
    </View>
  );
}
```

- [ ] **Step 3: Keep tested copy stable unless intentionally changing it**

Keep `Digitfall 4096` for this pass unless the tests are updated in the same task to expect `Number Drop`. Do not mix both names casually.

- [ ] **Step 4: Apply visual treatment**

Update styles for:

- `container`: bronze glass panel, gold border, darker shadow.
- `scorePlate`: largest high-priority stat.
- `queueChip`: beveled amber/gold chips.
- `reactorFill`: cyan fill inside bronze track.
- `iconButton`: small dark round buttons with gold/cyan border.

- [ ] **Step 5: Run focused tests**

Run: `npm test -- src/components/__tests__/HUD.test.tsx src/components/__tests__/GameScreen.test.tsx`

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/components/HUD.tsx src/components/__tests__/HUD.test.tsx src/components/__tests__/GameScreen.test.tsx
git commit -m "style: apply vault hud treatment"
```

---

### Task 5: Apply Vault Board Skin While Preserving Sizing Math

**Files:**
- Modify: `src/components/Board.tsx`
- Modify: `src/constants/tiles.ts`
- Test: `src/components/__tests__/Board.test.tsx`
- Test: `src/components/__tests__/GameScreen.test.tsx`

- [ ] **Step 1: Do not move board layout calculations**

Keep these calculations in `Board.tsx` during this task:

```ts
const fixedChromeHeight = wrapperPadding * 2 + boardTopHeight + columnHeaderHeight + scoreRowHeight + theme.spacing.xs * 3;
const fittedBoardWidth =
  availableBoardWidth > 0 && availableBoardHeight > 0
    ? Math.min(availableBoardWidth, availableBoardHeight * (BOARD_COLUMNS / BOARD_ROWS))
    : 0;
const fittedBoardHeight = fittedBoardWidth > 0 ? fittedBoardWidth * (BOARD_ROWS / BOARD_COLUMNS) : 0;
```

These lines are the current mobile-fit guardrails.

- [ ] **Step 2: Retune tile colors**

Update `src/constants/tiles.ts` so low values are warm gold/cream, mid values are amber/orange, high values introduce controlled cyan/white-hot contrast. Keep the same exported API.

- [ ] **Step 3: Update frame styles only**

Apply Luxury Arcade Vault styling to:

- `wrapper`: dark bronze frame.
- `board`: inset obsidian well with thin gold/cyan border.
- `cell`: recessed slots with subtle border.
- `selectedColumnCell`: cyan landing highlight.
- `lastDropCell`: amber impact border.
- `dropFxTile`: gold/cyan glow on falling tile.
- `timerPill`: compact vault timer.

- [ ] **Step 4: Preserve touch targets and labels**

Do not change the `Pressable` structure for column headers and cells. Keep `accessibilityLabel={isSelected ? "Drop" : ...}` so tests and screen readers retain behavior.

- [ ] **Step 5: Run focused tests**

Run: `npm test -- src/components/__tests__/Board.test.tsx src/components/__tests__/GameScreen.test.tsx`

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/components/Board.tsx src/constants/tiles.ts src/components/__tests__/Board.test.tsx src/components/__tests__/GameScreen.test.tsx
git commit -m "style: reskin reactor board as vault arena"
```

---

### Task 6: Extract Start and Countdown Overlays

**Files:**
- Create: `src/components/StartOverlay.tsx`
- Create: `src/components/CountdownOverlay.tsx`
- Modify: `src/components/GameScreen.tsx`
- Test: `src/components/__tests__/GameScreen.test.tsx`
- Test: `App.test.tsx`

- [ ] **Step 1: Create `StartOverlay`**

Move the current `coachOverlay` and `coachCard` markup from `GameScreen.tsx` into `StartOverlay`.

Required props:

```ts
type StartOverlayProps = {
  onStart: () => void;
};
```

Required accessibility:

```tsx
<Pressable accessibilityRole="button" accessibilityLabel="Start game" onPress={onStart}>
```

- [ ] **Step 2: Create `CountdownOverlay`**

Move countdown markup into a component.

Required props:

```ts
type CountdownOverlayProps = {
  cue: "3" | "2" | "1" | "GO";
};
```

- [ ] **Step 3: Update `GameScreen.tsx` composition**

Replace inline overlay markup with:

```tsx
{coachVisible ? <StartOverlay onStart={playStartCountdown} /> : null}
{isStarting && startCue ? <CountdownOverlay cue={startCue} /> : null}
```

- [ ] **Step 4: Apply vault visual style**

Use centered logo, dark vault card, gold button, and amber/cyan countdown glow. Keep the overlay bounded and centered.

- [ ] **Step 5: Run focused tests**

Run: `npm test -- src/components/__tests__/GameScreen.test.tsx App.test.tsx`

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/components/StartOverlay.tsx src/components/CountdownOverlay.tsx src/components/GameScreen.tsx src/components/__tests__/GameScreen.test.tsx App.test.tsx
git commit -m "refactor: extract vault start and countdown overlays"
```

---

### Task 7: Reskin Help Sheet and Result Modal

**Files:**
- Modify: `src/components/HowToPlaySheet.tsx`
- Modify: `src/components/ResultModal.tsx`
- Test: `src/components/__tests__/GameScreen.test.tsx`

- [ ] **Step 1: Keep help content player-facing**

Do not add any design explanation. Keep content as real instructions:

- `Guide`
- `How to Play`
- `Aim at a lane`
- `Press Drop`
- `Fuse matching numbers`
- `Charge the reactor`
- `Close`

- [ ] **Step 2: Apply bottom-sheet vault styling**

Update `HowToPlaySheet` styles:

- Backdrop remains dim and non-destructive.
- Sheet max height remains `78%`.
- Cards become dark bronze rows with thin gold border.
- Close button uses the same gold button style.

- [ ] **Step 3: Apply result modal vault styling**

Update `ResultModal` styles:

- Card remains centered and within mobile width.
- `Final Score` remains readable.
- Score stats use shared stat style or visually match `VaultStat`.
- `Try Again` remains the primary CTA.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- src/components/__tests__/GameScreen.test.tsx`

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/HowToPlaySheet.tsx src/components/ResultModal.tsx src/components/__tests__/GameScreen.test.tsx
git commit -m "style: reskin overlays with vault panels"
```

---

### Task 8: Mobile Fit Verification and Final Polish

**Files:**
- Modify only files already touched if fit issues are found.
- Test: full test suite and TypeScript.

- [ ] **Step 1: Run full automated verification**

Run: `npm run lint`

Expected: TypeScript completes with no errors.

Run: `npm test -- --runInBand`

Expected: Jest completes with no failed tests.

- [ ] **Step 2: Manual mobile checks**

Run: `npm start`

Check in Expo or a device/simulator:

- 390x844 class phone: board stays fully visible.
- 360x740 class phone: compact HUD activates and board stays fully visible.
- Start overlay: button visible without scrolling.
- Countdown overlay: number centered and not clipped.
- Help sheet: bottom sheet does not cover beyond viewport and close button is visible.
- Result modal: score card and button visible without overflow.

- [ ] **Step 3: Fix only viewport or readability issues**

Allowed fixes:

- Reduce padding in compact styles.
- Reduce HUD label letter spacing in compact mode.
- Reduce panel radius if it wastes space.
- Reduce shadow radius if performance or clipping suffers.

Not allowed in this task:

- Changing board dimensions or rows/columns.
- Adding new gameplay UI.
- Adding non-player-facing explanatory text.

- [ ] **Step 4: Final commit**

```bash
git add src
git commit -m "polish: verify luxury arcade mobile fit"
```

---

## Self-Review

- Spec coverage: The plan covers brand tokens, bitmap asset refresh, reusable UI primitives, HUD, board, start/countdown overlays, help sheet, result modal, compact layout, tests, and manual mobile fit checks.
- Placeholder scan: No task depends on unspecified files or `TODO` work. Each task names concrete files and verification commands.
- Type consistency: New component names are stable across tasks: `VaultPanel`, `VaultButton`, `VaultStat`, `StartOverlay`, and `CountdownOverlay`.
- Scope guard: This plan is visual-system work only. Gameplay engine, store logic, scoring, analytics, storage, and audio are intentionally out of scope.
