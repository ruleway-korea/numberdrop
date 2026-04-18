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

    expect(screen.getByText("Score")).toBeTruthy();
    expect(screen.getByText("Best")).toBeTruthy();
    expect(screen.getAllByText("Next")).toHaveLength(2);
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

    expect(screen.getByText("Column 3")).toBeTruthy();
  });
});
