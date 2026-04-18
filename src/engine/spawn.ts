import { PREVIEW_QUEUE_SIZE } from "@/engine/constants";
import type { TileValue } from "@/engine/types";

export type RandomSource = () => number;

export function pickSpawnValue(random: RandomSource): TileValue {
  const roll = random();

  if (roll < 0.55) {
    return 2;
  }

  if (roll < 0.85) {
    return 4;
  }

  return 8;
}

export function createSpawnQueue(random: RandomSource): TileValue[] {
  return Array.from({ length: PREVIEW_QUEUE_SIZE }, () => pickSpawnValue(random));
}
