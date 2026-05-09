import { COMBO_MULTIPLIERS } from "@/engine/constants";
import type { TileValue } from "@/engine/types";

export function getComboMultiplier(comboLevel: number): number {
  const multiplierIndex = Math.min(
    Math.max(comboLevel - 1, 0),
    COMBO_MULTIPLIERS.length - 1,
  );

  return COMBO_MULTIPLIERS[multiplierIndex];
}

export function getScoreForMerge(value: TileValue, comboLevel: number): number {
  const multiplier = getComboMultiplier(comboLevel);

  return Math.round(value * multiplier);
}
