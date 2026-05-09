import { describe, expect, it } from "@jest/globals";
import {
  defaultBalanceConfig,
  getRemoteBalanceConfig,
} from "@/services/remoteConfig";
import { pickSpawnValue } from "@/engine/spawn";

describe("remote balance config", () => {
  it("returns defaults when fetching config is unavailable", async () => {
    const config = await getRemoteBalanceConfig(async () => {
      throw new Error("offline");
    });

    expect(config).toEqual(defaultBalanceConfig);
  });

  it("returns defaults when fetched config is malformed", async () => {
    const config = await getRemoteBalanceConfig(async () => ({
      allowContinue: "yes",
      spawnWeights: { 2: 0.4, 4: 0.3, 8: 0.3 },
    }));

    expect(config).toEqual(defaultBalanceConfig);
  });

  it("returns defaults when fetched weights are invalid for spawn selection", async () => {
    const config = await getRemoteBalanceConfig(async () => ({
      allowContinue: true,
      spawnWeights: { 2: 0.4, 4: 0.3, 8: 0.5 },
    }));

    expect(config).toEqual(defaultBalanceConfig);
  });

  it("returns defaults when fetched config omits spawn weights", async () => {
    const config = await getRemoteBalanceConfig(async () => ({
      allowContinue: true,
    }));

    expect(config).toEqual(defaultBalanceConfig);
  });

  it("returns an isolated fallback config object", async () => {
    const config = await getRemoteBalanceConfig(async () => {
      throw new Error("offline");
    });

    config.allowContinue = false;
    config.spawnWeights[2] = 0;

    expect(defaultBalanceConfig.allowContinue).toBe(true);
    expect(defaultBalanceConfig.spawnWeights[2]).toBe(0.3);

    const nextConfig = await getRemoteBalanceConfig(async () => {
      throw new Error("offline");
    });

    expect(nextConfig).toEqual(defaultBalanceConfig);
  });

  it("accepts expanded spawn tables when the total weight is valid", async () => {
    const config = await getRemoteBalanceConfig(async () => ({
      allowContinue: false,
      spawnWeights: { 2: 0.2, 4: 0.25, 8: 0.25, 16: 0.2, 32: 0.1 },
    }));

    expect(config).toEqual({
      allowContinue: false,
      spawnWeights: { 2: 0.2, 4: 0.25, 8: 0.25, 16: 0.2, 32: 0.1 },
    });
  });

  it("uses provided spawn weights when choosing a spawn value", () => {
    expect(pickSpawnValue(() => 0.1, { 2: 0.1, 4: 0.2, 8: 0.7 })).toBe(4);
    expect(pickSpawnValue(() => 0.5, { 2: 0.1, 4: 0.2, 8: 0.7 })).toBe(8);
  });
});
