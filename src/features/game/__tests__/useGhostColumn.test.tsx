import React from "react";
import { act, render, screen } from "@testing-library/react-native";
import { beforeEach, describe, expect, it } from "@jest/globals";
import { Text } from "react-native";
import { useGhostColumn } from "@/features/game/useGhostColumn";
import { useGameStore } from "@/store/gameStore";

describe("useGhostColumn", () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true);
  });

  it("does not rerender a consumer when unrelated store fields change", () => {
    let renderCount = 0;

    function GhostConsumer() {
      renderCount += 1;
      const ghost = useGhostColumn();

      return <Text>{`${ghost.column}:${ghost.row}`}</Text>;
    }

    render(<GhostConsumer />);

    expect(screen.getByText("0:7")).toBeOnTheScreen();

    const initialRenderCount = renderCount;

    act(() => {
      useGameStore.setState({ score: 10 });
    });

    expect(renderCount).toBe(initialRenderCount);
  });
});
