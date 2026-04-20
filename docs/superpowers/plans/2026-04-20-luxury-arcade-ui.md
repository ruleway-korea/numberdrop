# Luxury Arcade UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade Number Drop from a clean prototype UI into a premium, immersive mobile arcade presentation without changing the gameplay loop.

**Architecture:** Centralize the new visual direction in theme tokens, then restyle the major gameplay surfaces (`HUD`, `ActiveBlock`, `Board`, overlays) while preserving existing state and interactions. Keep behavior stable and verify via focused component tests plus the full suite.

**Tech Stack:** React Native, TypeScript, Zustand, Jest, Testing Library

---

### Task 1: Lock the visual system

**Files:**
- Modify: `src/constants/theme.ts`
- Modify: `src/constants/tiles.ts`

- [ ] Define dark luxury-arcade color tokens and richer spacing/shadow-friendly values.
- [ ] Update tile palettes to pop against the darker board.
- [ ] Keep existing exports stable so component call sites do not break.

### Task 2: Rebuild the primary game surfaces

**Files:**
- Modify: `src/components/HUD.tsx`
- Modify: `src/components/ActiveBlock.tsx`
- Modify: `src/components/Board.tsx`
- Modify: `src/components/GameScreen.tsx`

- [ ] Preserve all current text labels and interactions relied on by tests.
- [ ] Restyle the HUD into a premium hero panel with branded hierarchy.
- [ ] Restyle the active block panel around stronger CTA and tactical copy.
- [ ] Restyle the board shell, selectors, cells, and hint area to match the new art direction.
- [ ] Add atmospheric background layers in `GameScreen`.

### Task 3: Restyle overlays

**Files:**
- Modify: `src/components/HowToPlaySheet.tsx`
- Modify: `src/components/ResultModal.tsx`

- [ ] Shift both overlays into the same dark bronze panel system.
- [ ] Keep existing close and restart semantics intact.

### Task 4: Verify and ship

**Files:**
- Modify: `src/components/__tests__/GameScreen.test.tsx`
- Modify: `src/components/__tests__/Board.test.tsx` (only if needed)

- [ ] Add or adjust tests only where UI semantics changed.
- [ ] Run the focused game screen test suite.
- [ ] Run the full test suite.
- [ ] Run `npm run lint`.
- [ ] Commit and push the finished redesign.
