import { describe, expect, it } from "@jest/globals";
import { getAdaptiveSpawnWeights, pickSpawnValue } from "@/engine/spawn";

describe("adaptive spawning", () => {
  it("keeps the opening queue readable with low-value tiles", () => {
    expect(getAdaptiveSpawnWeights({ score: 0, bestTile: 0 })).toEqual({
      2: 0.3,
      4: 0.3,
      8: 0.24,
      16: 0.12,
      32: 0.04,
    });
  });

  it("unlocks higher falling values as the board reaches larger tiles", () => {
    expect(getAdaptiveSpawnWeights({ score: 0, bestTile: 128 })).toMatchObject({
      64: 0.18,
      128: 0.08,
      256: 0.02,
    });

    expect(getAdaptiveSpawnWeights({ score: 0, bestTile: 1024 })).toMatchObject({
      512: 0.2,
      1024: 0.14,
      2048: 0.06,
    });
  });

  it("can select the top unlocked value from weighted rolls", () => {
    const weights = getAdaptiveSpawnWeights({ score: 13_000, bestTile: 1024 });

    expect(pickSpawnValue(() => 0.99, weights)).toBe(2048);
  });
});
