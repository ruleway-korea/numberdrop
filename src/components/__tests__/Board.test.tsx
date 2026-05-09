import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { Board } from "@/components/Board";
import { createEmptyBoard, setTileAt } from "@/engine/board";
import { useGameStore } from "@/store/gameStore";

describe("Board", () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true);
  });

  it("renders the board from store state", () => {
    const board = createEmptyBoard();
    setTileAt(board, 7, 0, 64);
    useGameStore.setState({ board });

    render(
      <Board
        ghostColumn={0}
        ghostRow={null}
        ghostLabel="Column 0"
        onSelectColumn={jest.fn()}
        onCommitColumn={jest.fn()}
      />,
    );

    expect(screen.getByText("64")).toBeTruthy();
    expect(screen.getByText("Reactor Grid")).toBeTruthy();
    expect(screen.queryByText(/predicted score/i)).toBeNull();
  });
});
