import { PREVIEW_QUEUE_SIZE } from "@/engine/constants";
import type { TileValue } from "@/engine/types";

export type RandomSource = () => number;
export type SpawnWeights = Partial<Record<TileValue, number>>;
type SpawnContext = {
  score: number;
  bestTile: number;
};

export const DEFAULT_SPAWN_WEIGHTS: SpawnWeights = {
  2: 0.3,
  4: 0.3,
  8: 0.24,
  16: 0.12,
  32: 0.04,
};

export function getAdaptiveSpawnWeights({ score, bestTile }: SpawnContext): SpawnWeights {
  const pressure = Math.max(bestTile, score / 3);

  if (pressure >= 4096) {
    return { 128: 0.08, 256: 0.16, 512: 0.24, 1024: 0.24, 2048: 0.28 };
  }

  if (pressure >= 2048) {
    return { 64: 0.08, 128: 0.14, 256: 0.2, 512: 0.22, 1024: 0.2, 2048: 0.16 };
  }

  if (pressure >= 1024) {
    return { 32: 0.08, 64: 0.14, 128: 0.18, 256: 0.2, 512: 0.2, 1024: 0.14, 2048: 0.06 };
  }

  if (pressure >= 512) {
    return { 16: 0.1, 32: 0.18, 64: 0.24, 128: 0.22, 256: 0.16, 512: 0.08, 1024: 0.02 };
  }

  if (pressure >= 256) {
    return { 8: 0.1, 16: 0.18, 32: 0.24, 64: 0.22, 128: 0.16, 256: 0.08, 512: 0.02 };
  }

  if (pressure >= 128) {
    return { 8: 0.2, 16: 0.24, 32: 0.28, 64: 0.18, 128: 0.08, 256: 0.02 };
  }

  if (pressure >= 64) {
    return { 4: 0.12, 8: 0.24, 16: 0.28, 32: 0.22, 64: 0.14 };
  }

  return DEFAULT_SPAWN_WEIGHTS;
}

export function pickSpawnValue(
  random: RandomSource,
  weights: SpawnWeights = DEFAULT_SPAWN_WEIGHTS,
): TileValue {
  const roll = random();
  let cursor = 0;
  const entries = Object.entries(weights)
    .map(([value, weight]) => [Number(value), weight ?? 0] as const)
    .filter(([, weight]) => weight > 0)
    .sort(([left], [right]) => left - right);

  if (entries.length === 0) {
    throw new Error("pickSpawnValue requires at least one positive spawn weight");
  }

  for (const [value, weight] of entries) {
    cursor += weight;

    if (roll < cursor) {
      return value;
    }
  }

  return entries[entries.length - 1][0];
}

export function createSpawnQueue(
  random: RandomSource,
  weights: SpawnWeights = DEFAULT_SPAWN_WEIGHTS,
): TileValue[] {
  return Array.from({ length: PREVIEW_QUEUE_SIZE }, () =>
    pickSpawnValue(random, weights),
  );
}
