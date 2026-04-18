import { PREVIEW_QUEUE_SIZE } from "@/engine/constants";
import type { TileValue } from "@/engine/types";

export type RandomSource = () => number;
export type SpawnWeights = { 2: number; 4: number; 8: number };

export const DEFAULT_SPAWN_WEIGHTS: SpawnWeights = {
  2: 0.55,
  4: 0.3,
  8: 0.15,
};

export function pickSpawnValue(
  random: RandomSource,
  weights: SpawnWeights = DEFAULT_SPAWN_WEIGHTS,
): TileValue {
  const roll = random();
  const twoThreshold = weights[2];
  const fourThreshold = twoThreshold + weights[4];

  if (roll < twoThreshold) {
    return 2;
  }

  if (roll < fourThreshold) {
    return 4;
  }

  return 8;
}

export function createSpawnQueue(
  random: RandomSource,
  weights: SpawnWeights = DEFAULT_SPAWN_WEIGHTS,
): TileValue[] {
  return Array.from({ length: PREVIEW_QUEUE_SIZE }, () =>
    pickSpawnValue(random, weights),
  );
}
