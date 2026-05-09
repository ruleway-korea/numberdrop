import AsyncStorage from "@react-native-async-storage/async-storage";

export const BEST_SCORE_STORAGE_KEY = "digitfall4096.best-score";

export async function loadBestScore(): Promise<number | null> {
  try {
    const storedValue = await AsyncStorage.getItem(BEST_SCORE_STORAGE_KEY);

    if (storedValue === null) {
      return null;
    }

    const bestScore = Number.parseInt(storedValue, 10);

    if (!Number.isFinite(bestScore) || bestScore < 0) {
      return null;
    }

    return bestScore;
  } catch {
    return null;
  }
}

export async function saveBestScore(bestScore: number): Promise<void> {
  try {
    await AsyncStorage.setItem(BEST_SCORE_STORAGE_KEY, String(bestScore));
  } catch {
    // Ignore persistence errors and keep gameplay responsive.
  }
}
