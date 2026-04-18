import type { SpawnWeights } from "@/engine/spawn";

export type BalanceConfig = {
  spawnWeights: SpawnWeights;
  allowContinue: boolean;
};

export const defaultBalanceConfig: BalanceConfig = {
  spawnWeights: { 2: 0.55, 4: 0.3, 8: 0.15 },
  allowContinue: true,
};

type BalanceConfigFetcher = () => Promise<BalanceConfig>;

export async function getRemoteBalanceConfig(
  fetcher: BalanceConfigFetcher,
): Promise<BalanceConfig> {
  try {
    return await fetcher();
  } catch {
    return defaultBalanceConfig;
  }
}
