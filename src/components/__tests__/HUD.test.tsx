import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { HUD } from "@/components/HUD";

describe("HUD", () => {
  it("allows top-line title and score text to shrink inside narrow headers", () => {
    render(
      <HUD
        score={123457}
        bestScore={123456}
        currentBlock={2048}
        currentPowerTile={null}
        nextQueue={[1024, 2048]}
        reactorEnergy={2}
        bestTile={2048}
        compact
        onOpenHelp={jest.fn()}
        onRestart={jest.fn()}
      />,
    );

    const titleStyle = StyleSheet.flatten(screen.getByText("Digitfall 4096").props.style);
    const scoreStyle = StyleSheet.flatten(screen.getByText("123457").props.style);

    expect(titleStyle.flexShrink).toBe(1);
    expect(scoreStyle.flexShrink).toBe(1);
  });
});
