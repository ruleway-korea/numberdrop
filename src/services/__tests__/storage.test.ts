import { beforeEach, describe, expect, it, jest } from "@jest/globals";

jest.mock(
  "@react-native-async-storage/async-storage",
  () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

import AsyncStorage from "@react-native-async-storage/async-storage";

import { BEST_SCORE_STORAGE_KEY, loadBestScore, saveBestScore } from "@/services/storage";

const mockedAsyncStorage = jest.mocked(AsyncStorage);

describe("storage", () => {
  beforeEach(() => {
    mockedAsyncStorage.getItem.mockReset();
    mockedAsyncStorage.setItem.mockReset();
  });

  it("loads the stored best score", async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce("128");

    await expect(loadBestScore()).resolves.toBe(128);
    expect(mockedAsyncStorage.getItem).toHaveBeenCalledWith(BEST_SCORE_STORAGE_KEY);
  });

  it("returns null when no best score is stored", async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce(null);

    await expect(loadBestScore()).resolves.toBeNull();
  });

  it("ignores invalid stored best score values", async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce("not-a-number");

    await expect(loadBestScore()).resolves.toBeNull();
  });

  it("saves the best score as a string", async () => {
    mockedAsyncStorage.setItem.mockResolvedValueOnce();

    await saveBestScore(256);

    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(BEST_SCORE_STORAGE_KEY, "256");
  });
});
