import { COMBO_MULTIPLIERS } from "@/engine/constants";
import type { TileValue } from "@/engine/types";

export function getScoreForMerge(value: TileValue, comboLevel: number): number {
  const multiplierIndex = Math.min(
    Math.max(comboLevel - 1, 0),
    COMBO_MULTIPLIERS.length - 1,
  );
  const multiplier = COMBO_MULTIPLIERS[multiplierIndex];

  return Math.round(value * multiplier);
}
