import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GameScreen } from "@/components/GameScreen";
import { useGameStore } from "@/store/gameStore";

describe("GameScreen", () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true);
    jest.useRealTimers();
  });

  function startGameFromCoach() {
    jest.useFakeTimers();
    fireEvent.press(screen.getByRole("button", { name: "Start game" }));
    finishStartCountdown();
  }

  function finishStartCountdown() {
    [720, 720, 720, 520].forEach((duration) => {
      act(() => {
        jest.advanceTimersByTime(duration);
      });
    });
  }

  it("renders score, best, and next queue labels", () => {
    render(<GameScreen />);

    expect(screen.getAllByText("Digitfall 4096").length).toBeGreaterThan(0);
    expect(screen.getByText("Score")).toBeTruthy();
    expect(screen.getByText("Best")).toBeTruthy();
    expect(screen.getByText("Time")).toBeTruthy();
    expect(screen.getByText("90")).toBeTruthy();
    expect(screen.getAllByText("Next")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Restart" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Start game" })).toBeTruthy();
  });

  it("waits for the start button before running the countdown and starting the timer", () => {
    render(<GameScreen />);

    expect(useGameStore.getState().phase).toBe("ready");
    expect(useGameStore.getState().currentBlock).toBeNull();

    jest.useFakeTimers();
    fireEvent.press(screen.getByRole("button", { name: "Start game" }));

    expect(screen.getAllByText("3").length).toBeGreaterThan(0);
    expect(useGameStore.getState().phase).toBe("ready");

    act(() => {
      jest.advanceTimersByTime(720);
    });
    expect(screen.getAllByText("2").length).toBeGreaterThan(0);

    finishStartCountdown();

    expect(useGameStore.getState().phase).toBe("aiming");
    expect(useGameStore.getState().currentBlock).not.toBeNull();
    expect(useGameStore.getState().remainingMs).toBeGreaterThan(59_000);
  });

  it("shows the opening coach mark until start is pressed", () => {
    render(<GameScreen />);

    expect(screen.getAllByText("Digitfall 4096").length).toBeGreaterThan(0);

    fireEvent.press(screen.getByRole("button", { name: "Start game" }));

    expect(screen.queryByText("Choose a lane, swipe down, and fuse connected numbers before the reactor timer burns out.")).toBeNull();
  });

  it("renders inside a safe-area container", () => {
    const view = render(<GameScreen />);

    expect(view.UNSAFE_getByType(SafeAreaView)).toBeTruthy();
  });

  it("updates the selected column when a column hit area is pressed", () => {
    const view = render(<GameScreen />);
    startGameFromCoach();

    fireEvent.press(view.getByLabelText("Column 4 hit area"));

    expect(useGameStore.getState().selectedColumn).toBe(3);
  });

  it("drops the active block into the selected column", async () => {
    const view = render(<GameScreen />);
    startGameFromCoach();
    const activeBlock = useGameStore.getState().currentBlock;

    fireEvent.press(view.getByLabelText("Column 4 hit area"));
    fireEvent.press(screen.getByRole("button", { name: "Drop" }));

    await waitFor(() => {
      const board = useGameStore.getState().board;
      expect(board[7][3]).toBe(activeBlock);
    });
  });

  it("does not score or mutate the board when only changing the aimed column", async () => {
    const view = render(<GameScreen />);
    startGameFromCoach();

    fireEvent.press(screen.getByRole("button", { name: "Drop" }));

    await waitFor(() => {
      expect(useGameStore.getState().board[7][0]).not.toBeNull();
    });

    const scoreAfterDrop = useGameStore.getState().score;
    const boardAfterDrop = useGameStore.getState().board.map((row) => [...row]);

    fireEvent.press(view.getByLabelText("Column 4 hit area"));
    fireEvent.press(view.getByLabelText("Column 5 hit area"));

    expect(useGameStore.getState().score).toBe(scoreAfterDrop);
    expect(useGameStore.getState().board).toEqual(boardAfterDrop);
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

    jest.useFakeTimers();
    fireEvent.press(screen.getByRole("button", { name: "Try Again" }));

    expect(useGameStore.getState().phase).toBe("ready");
    expect(screen.queryByText("Final Score")).toBeNull();
    expect(screen.getAllByText("3").length).toBeGreaterThan(0);

    finishStartCountdown();

    expect(useGameStore.getState().phase).toBe("aiming");
  });

  it("opens and closes the help sheet from the HUD", () => {
    render(<GameScreen />);

    expect(screen.queryByText("How to Play")).toBeNull();

    fireEvent.press(screen.getByRole("button", { name: "Help" }));

    expect(screen.getByText("How to Play")).toBeTruthy();
    expect(screen.getByText("1. Aim at a lane")).toBeTruthy();
    expect(screen.getByText("3. Fuse matching numbers")).toBeTruthy();

    fireEvent.press(screen.getByRole("button", { name: "Close help" }));

    expect(screen.queryByText("How to Play")).toBeNull();
  });
});
