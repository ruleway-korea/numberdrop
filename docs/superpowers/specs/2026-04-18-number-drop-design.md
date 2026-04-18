# Number Drop Design Spec

Date: 2026-04-18
Project: Number Drop
Platform: Expo + React Native mobile app
Status: Draft approved for planning

## 1. Product Goal

Number Drop is a short-session mobile puzzle game that combines the readability of number merging with the tactile feel of dropping blocks into columns.

The product goal is not "deep strategy first." The primary success criterion is tactile satisfaction:

- input must feel immediate
- drops must feel physical without becoming slow
- merges and combo chains must create fast, layered feedback
- retries must happen almost instantly

The intended session length is about one minute. The game should feel casual, forgiving, bright, and easy to restart, while still allowing stronger play through preview and positioning choices.

## 2. Agreed Product Constraints

- Scope target: launch-ready full design, including service hooks such as ads, analytics, remote tuning, and leaderboard support
- Primary product priority: tactile feel and immersion
- Input model: hybrid, with both drag-based positioning and tap-to-drop support
- Failure pressure: casual, with recovery opportunities
- Session target: approximately one minute per run
- Network posture: online-capable launch design, but core play must not depend on connectivity
- Platform target: mobile app only, built with Expo + React Native
- Visual direction: bright, soft casual puzzle presentation

## 3. Recommended System Approach

Recommended approach: hybrid layered architecture.

This project should not be implemented as a single UI-heavy store with game logic mixed into the screen layer. It also does not need a fully abstract custom game engine framework. The right balance is a layered structure with clear responsibility boundaries:

- core engine for deterministic board and scoring logic
- session store for app-facing runtime state
- presentation and FX layer for rendering and feel
- platform services for persistence, analytics, ads, and online integrations

This keeps balancing and testing tractable while allowing tactile iteration at the UI layer.

## 4. Architecture

### 4.1 Core Engine

The core engine owns rule evaluation only.

Responsibilities:

- board representation
- legal drop resolution
- merge detection
- chain merge resolution
- combo calculation inputs
- spawn decision inputs
- game-over detection

The engine must not depend on React, UI state, animation timing, ads, analytics, or persistence. It should accept an input action and produce:

- next board state
- score deltas
- combo metadata
- effect events for the presentation layer
- terminal state markers such as game over

This layer should be deterministic and easy to test with table-driven cases.

### 4.2 Session Store

The session store, implemented with Zustand, owns runtime session state exposed to the app.

Expected state includes:

- session phase
- current score
- best score snapshot
- current block
- next queue
- selected column
- boost inventory and limits
- continue availability
- pause and resume state
- transient UI flags that are not rule-authoritative

The session store delegates rule resolution to the engine. It should orchestrate turns, queue data for effects, and bridge between input handlers and rendering.

### 4.3 Presentation and FX

This layer owns everything the player feels.

Responsibilities:

- board rendering
- current block movement
- ghost landing preview
- drag and tap input handling
- merge flashes
- combo popups
- screen shake
- haptics
- sound
- short particle-style reactions

It consumes engine output and translates effect events into fast, readable feedback. It must remain responsive even when online services are unavailable.

### 4.4 Platform Services

This layer owns launch-oriented integrations:

- local save and restore
- leaderboard submission
- analytics logging
- ad loading and reward handling
- remote configuration
- app lifecycle hooks

These services must be non-blocking relative to core gameplay. A failed leaderboard post or analytics upload must never interrupt a run.

## 5. Core Gameplay Loop

The run state machine is:

`Ready -> Spawning -> Aiming -> Dropping -> Resolving -> Refill -> CheckEnd -> NextTurn`

### 5.1 Ready

Initialize the board, score, queue, and run metadata. Startup friction must be minimal. The player should reach interactive play almost immediately.

### 5.2 Spawning

Spawn the current block into the top entry area and expose the next queue. The queue should usually show at least two upcoming blocks to support recovery-oriented decisions.

### 5.3 Aiming

The player may:

- drag to reposition the current block across columns
- tap a column for immediate snap selection and drop intent

A ghost preview shows the landing column and target slot.

### 5.4 Dropping

Once input is committed, the block drops into the selected column. Visual motion can feel physical, but the underlying placement result must be deterministic.

### 5.5 Resolving

After landing, the engine resolves all valid merges and chain reactions. This stage emits:

- updated board state
- score changes
- combo tier info
- effect events for visuals, sound, and haptics

Chain resolution should feel satisfying without stalling the next interaction for too long.

### 5.6 Refill

Advance the next queue, create a new current block, and update any turn-based values such as boost eligibility or dynamic spawn weights.

### 5.7 CheckEnd

If a new block cannot legally enter play, the run ends immediately.

### 5.8 GameOver

The result screen should be short and decisive:

- final score
- highest tile reached
- best score comparison
- restart
- optional rewarded continue

The dominant action should always be restart.

## 6. Rules and Balancing Principles

### 6.1 Board Size

Board size remains `6x8`.

Reasoning:

- enough horizontal choice for aiming
- enough vertical pressure for short-session recovery play
- good readability on mobile portrait screens

### 6.2 Spawn Progression

Default spawn pool should center on:

- early: 2, 4, 8
- later unlock pressure: 16 enters more consistently after progression thresholds

Higher-value special spawns such as 32 or 64 should exist as controlled pacing tools, not as frequent random disruption.

### 6.3 Pressure Model

The game should create recoverable pressure.

The player should often feel:

- close to failure
- able to recover through preview reading
- rewarded for surviving a bad board

This means spawn tuning, queue visibility, boost tools, and merge opportunities should support last-second stabilization rather than early hard locks.

### 6.4 Combo Model

Combos are both score reward and sensory reward.

- 1 combo: light visual confirmation
- 2 to 3 combo: stronger popup, haptic, layered sound
- 4+ combo: short high-intensity celebration without dragging out the turn

The presentation must stack cleanly. Effects should be brief and composable rather than long and blocking.

### 6.5 Failure and Continue

Game over occurs when the next block cannot enter valid play.

An optional rewarded continue may be allowed once per run. This is a recovery valve, not a default expectation.

### 6.6 Scoring

Primary score rule:

`merged value x combo multiplier`

Secondary bonuses may exist for:

- quick decision pacing
- danger recovery moments
- personal best tile milestones

These bonuses must stay secondary. The main score source should remain legible to players.

## 7. UI and UX Structure

### 7.1 Screen Model

The app should emphasize a single immediate play screen. Navigation depth should be minimal because the core product value is quick-entry repeat play.

### 7.2 Top HUD

The top area should display:

- current score
- best score
- pause
- next queue

The most visually important elements are current score and next queue.

### 7.3 Board Area

The center contains:

- the 6x8 board
- the active block
- a ghost preview for selected landing position

Drag should feel soft and direct. Tap should feel fast and decisive.

### 7.4 Bottom Actions

The lower area should be reserved for optional support actions rather than mandatory core controls.

Possible actions:

- shuffle-like recovery tool
- hold or swap mechanic if retained after prototyping
- continue token or boost triggers

Core play must remain understandable from direct board interaction alone.

### 7.5 Result Screen

The result screen should prioritize:

- score summary
- highest tile
- record feedback
- replay
- rewarded continue

Replay must be the clearest and fastest action.

### 7.6 Visual Direction

The visual tone should be bright, soft, and friendly. Blocks should be color-coded by number tier in a way that is easy to parse instantly. Effects should feel playful and polished without reducing legibility.

## 8. Technical Stack

- Expo SDK
- React Native
- TypeScript
- Zustand for session state
- react-native-reanimated for animation
- react-native-gesture-handler for touch input

Supporting utilities may include:

- haptics support via Expo-compatible package
- local persistence for settings and best score
- analytics SDK selected later based on launch stack
- ad integration selected later based on store and region constraints

## 9. Service and Launch Features

### 9.1 Local Persistence

Local storage must cover:

- best score
- settings
- tutorial completion flag
- lightweight session recovery if the app is backgrounded

### 9.2 Online Features

Online integrations should include:

- leaderboard submission
- analytics event reporting
- remote balance configuration
- live event and reward toggles when needed

The run loop must continue correctly even if all online requests fail.

### 9.3 Analytics

Recommended event set:

- `run_started`
- `run_ended`
- `highest_tile_reached`
- `combo_peak`
- `continue_used`
- `session_duration`
- `reward_ad_claimed`
- `restart_tapped`

Analytics should be intentionally sparse and decision-oriented.

### 9.4 Ads

Ad strategy should favor rewarded ads over disruptive interstitial frequency.

Recommended structure:

- rewarded continue after game over
- optional reward surfaces tied to recovery or bonus value
- minimal interruption during the core one-minute play loop

Aggressive mid-loop interruption would directly conflict with the tactile priority of the product.

### 9.5 Remote Config

Remote config should control at minimum:

- spawn distributions
- special spawn thresholds
- continue limits
- boost allowances
- ad frequency and reward values

This is required for balancing and post-launch operations.

### 9.6 Score Integrity

The security goal is practical abuse reduction, not perfect anti-cheat.

Recommended safeguards:

- validate submission payload shape
- tag scores with app version and device session metadata
- detect obviously impossible scoring patterns

## 10. Module Boundaries

Initial module split:

- `src/engine`
  - deterministic board logic
  - merge logic
  - score math
  - spawn weighting
- `src/store`
  - Zustand session store
  - run orchestration
- `src/components`
  - board
  - block
  - HUD
  - result modal
  - effect overlays
- `src/services`
  - persistence
  - analytics
  - ads
  - leaderboard
  - remote config
- `src/constants`
  - balancing defaults
  - tile metadata
  - timing constants
- `src/utils`
  - formatting
  - helpers that are not rule-authoritative

The main boundary rule is:

- engine decides what happened
- store decides when phases advance
- presentation decides how it feels
- services observe and persist outcomes

## 11. Error Handling Principles

- if analytics fails, keep playing
- if leaderboard submission fails, finish the run normally and allow retry later or silent drop
- if ad loading fails, hide or disable the reward path without breaking result flow
- if remote config fails, use bundled defaults
- if local restore fails, start a clean session rather than blocking app startup

## 12. Testing Strategy

### 12.1 Engine Tests

The engine should receive the deepest automated coverage.

Priority cases:

- block landing resolution
- merge detection
- multi-step chain merges
- score and combo outputs
- spawn distribution rules
- game-over detection

### 12.2 Store Tests

Store-level tests should validate:

- state transitions between run phases
- queue refill behavior
- continue usage constraints
- pause and resume handling

### 12.3 UI Verification

UI and interaction verification should focus on:

- drag latency and tap response
- ghost preview correctness
- result screen replay speed
- no stalled interaction during chained effect playback

### 12.4 Service Tests

Service-facing tests should confirm graceful degradation when:

- network is unavailable
- ads fail to load
- remote config is missing
- leaderboard submission errors occur

## 13. Delivery Strategy

Although this is a launch-ready full design, implementation should still be sequenced in layers:

1. core playable loop
2. tactile polish and UX speed
3. persistence and result flow
4. service integrations
5. launch tuning and validation

This sequencing preserves product feel first while still supporting the approved launch-ready scope.

