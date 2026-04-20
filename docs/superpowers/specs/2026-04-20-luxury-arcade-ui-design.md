# Number Drop Luxury Arcade UI Design

## Goal

Transform the current playable prototype into a polished mobile game presentation with stronger immersion, clearer hierarchy, and a premium arcade tone.

## Visual Direction

- Use a dark stage-like background with bronze and amber highlights instead of the flat light-beige palette.
- Treat the top HUD as a branded hero panel rather than a row of utility cards.
- Make the active tile and primary drop action feel urgent and high-value.
- Frame the board as the visual centerpiece with deeper contrast, stronger selected-column feedback, and more premium tile presentation.
- Keep the existing gameplay loop intact. This is a visual/UX upgrade, not a mechanics change.

## Layout

### 1. Screen Shell

- `GameScreen` gets layered atmospheric background glows behind the content.
- Main content stack remains `HUD -> ActiveBlock -> Board`, but each section becomes a more deliberate stage card.

### 2. Hero HUD

- Merge title, subtitle, score, best, queue, and help button into one large premium panel.
- Score cards should read quickly and feel like dashboard counters.
- Queue preview should look like collectible chips instead of plain text.

### 3. Action Stage

- Active tile gets its own emphasis card.
- Aiming text becomes a larger tactical readout.
- Primary `Drop` CTA becomes the most visually prominent button on the screen.
- Add short tactical microcopy to increase perceived sophistication.

### 4. Board Arena

- Add stronger frame treatment around the board.
- Column selectors become pills that feel intentionally touchable.
- Board cells become darker recessed slots so live tiles pop.
- Selected and ghost states need stronger contrast and warmer highlight tones.

### 5. Overlays

- `ResultModal` should match the same luxury arcade panel language.
- `HowToPlaySheet` should shift from bright tutorial card styling to the darker branded system.

## Interaction and Accessibility

- Preserve current tap/long-press column affordances.
- Preserve current help open/close behavior and result modal restart flow.
- Keep text contrast high enough for readability on dark backgrounds.
- Do not hide essential labels relied on by tests or screen readers.

## Scope

In scope:
- Theme tokens
- Core game screen visual redesign
- Help sheet visual redesign
- Result modal visual redesign
- Supporting tests for key UI text/controls

Out of scope:
- New gameplay mechanics
- Audio
- Backend/service changes
- Complex animation systems
