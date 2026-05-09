jest.mock(
  "@react-native-async-storage/async-storage",
  () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-audio", () => ({
  setAudioModeAsync: jest.fn(async () => undefined),
  useAudioPlayer: jest.fn(() => ({
    seekTo: jest.fn(),
    play: jest.fn(),
    pause: jest.fn(),
    loop: false,
    volume: 1,
    playbackRate: 1,
  })),
  useAudioPlayerStatus: jest.fn(() => ({
    isLoaded: true,
  })),
}));
