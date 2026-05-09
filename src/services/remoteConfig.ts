import { DEFAULT_SPAWN_WEIGHTS, type SpawnWeights } from "@/engine/spawn";

export type BalanceConfig = {
  spawnWeights: SpawnWeights;
  allowContinue: boolean;
};

export const defaultBalanceConfig: BalanceConfig = {
  spawnWeights: { ...DEFAULT_SPAWN_WEIGHTS },
  allowContinue: true,
};

type BalanceConfigFetcher = () => Promise<unknown>;
const EXPECTED_TOTAL_WEIGHT = 1;
const TOTAL_WEIGHT_TOLERANCE = 0.000001;

function cloneBalanceConfig(config: BalanceConfig): BalanceConfig {
  return {
    allowContinue: config.allowContinue,
    spawnWeights: { ...config.spawnWeights },
  };
}

function isValidSpawnWeight(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isValidBalanceConfig(value: unknown): value is BalanceConfig {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const config = value as {
    allowContinue?: unknown;
    spawnWeights?: Partial<Record<keyof SpawnWeights, unknown>>;
  };

  if (typeof config.allowContinue !== "boolean") {
    return false;
  }

  const spawnWeights = config.spawnWeights;

  if (typeof spawnWeights !== "object" || spawnWeights === null) {
    return false;
  }

  const weights = Object.values(spawnWeights);
  const validWeights = weights.filter(isValidSpawnWeight);

  if (weights.length === 0 || validWeights.length !== weights.length) {
    return false;
  }

  const totalWeight = validWeights.reduce((total, weight) => total + weight, 0);

  return (
    Math.abs(totalWeight - EXPECTED_TOTAL_WEIGHT) <= TOTAL_WEIGHT_TOLERANCE
  );
}

export async function getRemoteBalanceConfig(
  fetcher: BalanceConfigFetcher,
): Promise<BalanceConfig> {
  try {
    const config = await fetcher();

    if (isValidBalanceConfig(config)) {
      return cloneBalanceConfig(config);
    }
  } catch {
    return cloneBalanceConfig(defaultBalanceConfig);
  }

  return cloneBalanceConfig(defaultBalanceConfig);
}
