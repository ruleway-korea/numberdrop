import { beforeEach, describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { FXLayer } from "@/components/FXLayer";
import { useGameStore } from "@/store/gameStore";

describe("FXLayer", () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true);
  });

  it("renders a score burst without a combo badge for single merges", () => {
    useGameStore.setState((state) => ({
      ...state,
      lastScoreEvent: {
        id: 1,
        roundIndex: 1,
        comboLevel: 1,
        comboMultiplier: 1,
        timeMultiplier: 1,
        totalMultiplier: 1,
        scoreDelta: 4,
      },
    }));

    render(<FXLayer />);

    expect(screen.getByText("STEP 1")).toBeTruthy();
    expect(screen.getByText("+4")).toBeTruthy();
    expect(screen.queryByText(/COMBO/)).toBeNull();
  });

  it("renders combo and time bonus multipliers for boosted chained merges", () => {
    useGameStore.setState((state) => ({
      ...state,
      lastScoreEvent: {
        id: 2,
        roundIndex: 2,
        comboLevel: 2,
        comboMultiplier: 1.5,
        timeMultiplier: 2,
        totalMultiplier: 3,
        scoreDelta: 36,
      },
    }));

    render(<FXLayer />);

    expect(screen.getByText("+36")).toBeTruthy();
    expect(screen.getByText("COMBO 2")).toBeTruthy();
    expect(screen.getByText("x1.5")).toBeTruthy();
    expect(screen.getByText("TIME x2")).toBeTruthy();
  });

  it("emphasizes the final countdown seconds", () => {
    useGameStore.setState((state) => ({
      ...state,
      phase: "aiming",
      remainingMs: 5_000,
      timeBonusMultiplier: 3,
    }));

    render(<FXLayer />);

    expect(screen.getByText("5")).toBeTruthy();
  });
});
