import { beforeEach, describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { GameScreen } from "@/components/GameScreen";
import { useGameStore } from "@/store/gameStore";

describe("GameScreen", () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true);
  });

  it("renders score, best, and next queue labels", () => {
    render(<GameScreen />);

    expect(screen.getByText("Score")).toBeTruthy();
    expect(screen.getByText("Best")).toBeTruthy();
    expect(screen.getAllByText("Next")).toHaveLength(2);
  });

  it("starts a run on mount", () => {
    render(<GameScreen />);

    expect(useGameStore.getState().phase).toBe("aiming");
    expect(useGameStore.getState().currentBlock).not.toBeNull();
  });
});
