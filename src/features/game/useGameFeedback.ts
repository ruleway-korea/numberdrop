import { useCallback, useEffect, useRef } from "react";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import * as Haptics from "expo-haptics";
import { useGameStore } from "@/store/gameStore";

const scoreSound = require("../../../assets/sounds/score.mp3");
const comboSound = require("../../../assets/sounds/combo.mp3");
const comboPowerSound = require("../../../assets/sounds/combo-power.mp3");
const bgmLoop = require("../../../assets/sounds/bgm-loop.mp3");
const countdownSound = require("../../../assets/sounds/countdown.mp3");
const dropSound = require("../../../assets/sounds/drop.mp3");

function replay(player: ReturnType<typeof useAudioPlayer>) {
  try {
    player.seekTo(0);
    player.play();
  } catch {
    // Feedback should never block gameplay.
  }
}

export function useGameFeedback() {
  const lastScoreEvent = useGameStore((state) => state.lastScoreEvent);
  const phase = useGameStore((state) => state.phase);
  const remainingMs = useGameStore((state) => state.remainingMs);
  const timeBonusMultiplier = useGameStore((state) => state.timeBonusMultiplier);
  const lastDrop = useGameStore((state) => state.lastDrop);
  const lastPlayedIdRef = useRef<number | null>(null);
  const hasPlayedCountdownRef = useRef(false);
  const lastDropRef = useRef<typeof lastDrop>(null);
  const scorePlayer = useAudioPlayer(scoreSound, { downloadFirst: true });
  const comboPlayer = useAudioPlayer(comboSound, { downloadFirst: true });
  const comboPowerPlayer = useAudioPlayer(comboPowerSound, { downloadFirst: true });
  const bgmPlayer = useAudioPlayer(bgmLoop, { downloadFirst: true });
  const bgmStatus = useAudioPlayerStatus(bgmPlayer);
  const countdownPlayer = useAudioPlayer(countdownSound, { downloadFirst: true });
  const dropPlayer = useAudioPlayer(dropSound, { downloadFirst: true });

  const primeAudio = useCallback(() => {
    try {
      bgmPlayer.loop = true;
      bgmPlayer.volume = 0;
      bgmPlayer.play();

      setTimeout(() => {
        try {
          bgmPlayer.pause();
          bgmPlayer.seekTo(0);
          bgmPlayer.volume = 0.38;
        } catch {
          // Audio priming is best-effort.
        }
      }, 80);
    } catch {
      // Some platforms only allow playback after the asset is ready.
    }
  }, [bgmPlayer]);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: "duckOthers",
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    const shouldPlay = phase === "aiming" || phase === "resolving";
    const playbackRate = timeBonusMultiplier >= 3 ? 1.5 : timeBonusMultiplier >= 2 ? 1.25 : 1;

    let retryId: ReturnType<typeof setTimeout> | null = null;

    try {
      bgmPlayer.loop = true;
      bgmPlayer.volume = 0.38;
      bgmPlayer.playbackRate = playbackRate;

      if (shouldPlay && bgmStatus.isLoaded) {
        bgmPlayer.play();
        retryId = setTimeout(() => {
          try {
            bgmPlayer.play();
          } catch {
            // Background music retry is best-effort.
          }
        }, 250);
      } else {
        bgmPlayer.pause();
      }
    } catch {
      // Background music is decorative and should never block gameplay.
    }

    return () => {
      if (retryId) {
        clearTimeout(retryId);
      }
    };
  }, [bgmPlayer, bgmStatus.isLoaded, phase, timeBonusMultiplier]);

  useEffect(() => {
    const shouldPlayCountdown = (phase === "aiming" || phase === "resolving") && remainingMs > 0 && remainingMs <= 3_000;

    if (!shouldPlayCountdown) {
      hasPlayedCountdownRef.current = false;
      return;
    }

    if (hasPlayedCountdownRef.current) {
      return;
    }

    hasPlayedCountdownRef.current = true;
    countdownPlayer.volume = 0.16;
    replay(countdownPlayer);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [countdownPlayer, phase, remainingMs]);

  useEffect(() => {
    if (!lastDrop || lastDropRef.current === lastDrop) {
      return;
    }

    lastDropRef.current = lastDrop;
    replay(dropPlayer);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [dropPlayer, lastDrop]);

  useEffect(() => {
    if (!lastScoreEvent || lastPlayedIdRef.current === lastScoreEvent.id) {
      return;
    }

    lastPlayedIdRef.current = lastScoreEvent.id;

    if (lastScoreEvent.totalMultiplier >= 3 || lastScoreEvent.timeMultiplier >= 3) {
      replay(comboPowerPlayer);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    }

    if (lastScoreEvent.comboLevel > 1 || lastScoreEvent.timeMultiplier > 1) {
      replay(comboPlayer);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      return;
    }

    replay(scorePlayer);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [comboPlayer, comboPowerPlayer, lastScoreEvent, scorePlayer]);

  return { primeAudio };
}
