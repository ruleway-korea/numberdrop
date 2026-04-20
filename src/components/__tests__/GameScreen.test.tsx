import { beforeEach, describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GameScreen } from "@/components/GameScreen";
import { useGameStore } from "@/store/gameStore";

describe("GameScreen", () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true);
  });

  it("renders score, best, and next queue labels", () => {
    render(<GameScreen />);

    expect(screen.getByText("Precision Merge Arcade")).toBeTruthy();
    expect(screen.getByText("Score")).toBeTruthy();
    expect(screen.getByText("Best")).toBeTruthy();
    expect(screen.getAllByText("Next")).toHaveLength(2);
    expect(screen.getByText("Board pressure rising")).toBeTruthy();
  });

  it("starts a run on mount", () => {
    render(<GameScreen />);

    expect(useGameStore.getState().phase).toBe("aiming");
    expect(useGameStore.getState().currentBlock).not.toBeNull();
  });

  it("renders inside a safe-area container", () => {
    const view = render(<GameScreen />);

    expect(view.UNSAFE_getByType(SafeAreaView)).toBeTruthy();
  });

  it("updates the selected column label when a column hit area is pressed", () => {
    const view = render(<GameScreen />);
    const columnLabels = Array.from({ length: 6 }, (_, column) => `Column ${column + 1} hit area`);

    expect(new Set(columnLabels).size).toBe(6);
    columnLabels.forEach((label) => {
      expect(view.getByLabelText(label)).toBeTruthy();
    });

    fireEvent.press(view.getByLabelText("Column 4 hit area"));

    expect(screen.getByText("Column 4")).toBeTruthy();
  });

  it("shows the result modal with a try again action when the run is over", () => {
    useGameStore.setState({
      ...useGameStore.getState(),
      phase: "gameOver",
      score: 128,
      bestScore: 256,
    });

    render(<GameScreen />);

    expect(screen.getByText("Final Score")).toBeTruthy();
    expect(screen.getAllByText("128").length).toBeGreaterThan(0);
    expect(screen.getAllByText("256").length).toBeGreaterThan(0);

    fireEvent.press(screen.getByRole("button", { name: "Try Again" }));

    expect(useGameStore.getState().phase).toBe("aiming");
    expect(screen.queryByText("Final Score")).toBeNull();
  });

  it("opens and closes the help sheet from the HUD", () => {
    render(<GameScreen />);

    expect(screen.queryByText("How to Play")).toBeNull();

    fireEvent.press(screen.getByRole("button", { name: "Help" }));

    expect(screen.getByText("How to Play")).toBeTruthy();
    expect(screen.getByText("1. Pick a column")).toBeTruthy();
    expect(screen.getByText("3. Watch the next queue")).toBeTruthy();

    fireEvent.press(screen.getByRole("button", { name: "Close help" }));

    expect(screen.queryByText("How to Play")).toBeNull();
  });
});
