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

  it("uses provided spawn weights when choosing a spawn value", () => {
    expect(pickSpawnValue(() => 0.1, { 2: 0.1, 4: 0.2, 8: 0.7 })).toBe(4);
    expect(pickSpawnValue(() => 0.5, { 2: 0.1, 4: 0.2, 8: 0.7 })).toBe(8);
  });
});
