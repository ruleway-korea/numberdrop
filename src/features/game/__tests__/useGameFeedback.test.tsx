import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render } from "@testing-library/react-native";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import * as Haptics from "expo-haptics";
import { Text } from "react-native";
import { useGameFeedback } from "@/features/game/useGameFeedback";
import { useGameStore } from "@/store/gameStore";

const mockPlayers = [
  { seekTo: jest.fn(), play: jest.fn(), pause: jest.fn(), loop: false, volume: 1, playbackRate: 1 },
  { seekTo: jest.fn(), play: jest.fn(), pause: jest.fn(), loop: false, volume: 1, playbackRate: 1 },
  { seekTo: jest.fn(), play: jest.fn(), pause: jest.fn(), loop: false, volume: 1, playbackRate: 1 },
  { seekTo: jest.fn(), play: jest.fn(), pause: jest.fn(), loop: false, volume: 1, playbackRate: 1 },
  { seekTo: jest.fn(), play: jest.fn(), pause: jest.fn(), loop: false, volume: 1, playbackRate: 1 },
  { seekTo: jest.fn(), play: jest.fn(), pause: jest.fn(), loop: false, volume: 1, playbackRate: 1 },
];

let mockPlayerIndex = 0;

const loadedAudioStatus = {
  id: 1,
  currentTime: 0,
  playbackState: "ready",
  timeControlStatus: "paused",
  reasonForWaitingToPlay: "",
  mute: false,
  duration: 1,
  playing: false,
  loop: false,
  didJustFinish: false,
  isBuffering: false,
  isLoaded: true,
  playbackRate: 1,
  shouldCorrectPitch: true,
};

jest.mock("expo-audio", () => ({
  setAudioModeAsync: jest.fn(async () => undefined),
  useAudioPlayer: jest.fn(() => mockPlayers[mockPlayerIndex++]),
  useAudioPlayerStatus: jest.fn(() => loadedAudioStatus),
}));

jest.mock("expo-haptics", () => ({
  ImpactFeedbackStyle: {
    Light: "Light",
    Medium: "Medium",
    Heavy: "Heavy",
  },
  NotificationFeedbackType: {
    Success: "Success",
  },
  impactAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
}));

function FeedbackHarness() {
  useGameFeedback();

  return <Text>feedback</Text>;
}

describe("useGameFeedback", () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true);
    mockPlayerIndex = 0;
    mockPlayers.forEach((player) => {
      player.seekTo.mockClear();
      player.play.mockClear();
      player.pause.mockClear();
      player.loop = false;
      player.volume = 1;
      player.playbackRate = 1;
    });
    jest.clearAllMocks();
  });

  it("configures audio mode for app playback", () => {
    render(<FeedbackHarness />);

    expect(setAudioModeAsync).toHaveBeenCalledWith({
      playsInSilentMode: true,
      interruptionMode: "duckOthers",
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    });
  });

  it("plays the light score feedback for a single merge", () => {
    useGameStore.setState((state) => ({
      ...state,
      lastScoreEvent: {
        id: 1,
        roundIndex: 1,
        comboLevel: 1,
        comboMultiplier: 1,
        timeMultiplier: 1,
        totalMultiplier: 1,
        scoreDelta: 4,
      },
    }));

    render(<FeedbackHarness />);

    expect(mockPlayers[0].seekTo).toHaveBeenCalledWith(0);
    expect(mockPlayers[0].play).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });

  it("plays the strongest feedback for boosted late combo events", () => {
    useGameStore.setState((state) => ({
      ...state,
      lastScoreEvent: {
        id: 2,
        roundIndex: 3,
        comboLevel: 3,
        comboMultiplier: 2,
        timeMultiplier: 3,
        totalMultiplier: 6,
        scoreDelta: 144,
      },
    }));

    render(<FeedbackHarness />);

    expect(mockPlayers[2].seekTo).toHaveBeenCalledWith(0);
    expect(mockPlayers[2].play).toHaveBeenCalledTimes(1);
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Success);
  });

  it("loops background music and speeds it up in late time windows", () => {
    useGameStore.setState((state) => ({
      ...state,
      phase: "aiming",
      remainingMs: 20_000,
      timeBonusMultiplier: 2,
    }));

    render(<FeedbackHarness />);

    expect(mockPlayers[3].loop).toBe(true);
    expect(mockPlayers[3].volume).toBe(0.38);
    expect(mockPlayers[3].playbackRate).toBe(1.25);
    expect(mockPlayers[3].play).toHaveBeenCalledTimes(1);
    expect(useAudioPlayer).toHaveBeenNthCalledWith(4, expect.anything(), { downloadFirst: true });
  });

  it("waits for background music to load before playing", () => {
    jest.mocked(useAudioPlayerStatus).mockReturnValueOnce({ ...loadedAudioStatus, isLoaded: false });
    useGameStore.setState((state) => ({
      ...state,
      phase: "aiming",
      remainingMs: 60_000,
      timeBonusMultiplier: 1,
    }));

    render(<FeedbackHarness />);

    expect(mockPlayers[3].pause).toHaveBeenCalledTimes(1);
    expect(mockPlayers[3].play).not.toHaveBeenCalled();
  });

  it("plays the softened countdown once when the clock enters the final three seconds", () => {
    useGameStore.setState((state) => ({
      ...state,
      phase: "aiming",
      remainingMs: 3_000,
      timeBonusMultiplier: 3,
    }));

    render(<FeedbackHarness />);

    expect(mockPlayers[4].seekTo).toHaveBeenCalledWith(0);
    expect(mockPlayers[4].play).toHaveBeenCalledTimes(1);
    expect(mockPlayers[4].volume).toBe(0.16);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });

  it("does not play the countdown before the final three seconds", () => {
    useGameStore.setState((state) => ({
      ...state,
      phase: "aiming",
      remainingMs: 6_000,
      timeBonusMultiplier: 3,
    }));

    render(<FeedbackHarness />);

    expect(mockPlayers[4].play).not.toHaveBeenCalled();
  });

  it("plays a light landing sound for a committed drop", () => {
    useGameStore.setState((state) => ({
      ...state,
      phase: "aiming",
      lastDrop: { row: 5, column: 2, value: 8 },
    }));

    render(<FeedbackHarness />);

    expect(mockPlayers[5].seekTo).toHaveBeenCalledWith(0);
    expect(mockPlayers[5].play).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });
});
