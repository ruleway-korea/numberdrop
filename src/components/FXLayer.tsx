import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";
import { useGameStore } from "@/store/gameStore";

export function FXLayer() {
  const lastScoreEvent = useGameStore((state) => state.lastScoreEvent);
  const lastMilestone = useGameStore((state) => state.lastMilestone);
  const phase = useGameStore((state) => state.phase);
  const remainingMs = useGameStore((state) => state.remainingMs);
  const progress = useRef(new Animated.Value(0)).current;
  const countdownProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!lastScoreEvent) {
      progress.setValue(0);
      return;
    }

    progress.setValue(0);

    Animated.sequence([
      Animated.spring(progress, {
        toValue: 1,
        damping: 9,
        stiffness: 170,
        mass: 0.75,
        useNativeDriver: true,
      }),
      Animated.timing(progress, {
        toValue: 0,
        duration: 650,
        delay: 520,
        useNativeDriver: true,
      }),
    ]).start();
  }, [lastScoreEvent, progress]);

  const intensity = lastScoreEvent ? Math.min(lastScoreEvent.totalMultiplier, 4) : 1;
  const isCombo = (lastScoreEvent?.comboLevel ?? 0) > 1;
  const isTargetMilestone = lastMilestone?.value === 4096;
  const hasTimeBonus = (lastScoreEvent?.timeMultiplier ?? 1) > 1;
  const countdownSecond = Math.ceil(remainingMs / 1_000);
  const shouldShowCountdown =
    (phase === "aiming" || phase === "resolving") && countdownSecond >= 1 && countdownSecond <= 5;

  useEffect(() => {
    if (!shouldShowCountdown) {
      countdownProgress.setValue(0);
      return;
    }

    countdownProgress.setValue(0);
    Animated.sequence([
      Animated.spring(countdownProgress, {
        toValue: 1,
        damping: 7,
        stiffness: 220,
        mass: 0.7,
        useNativeDriver: true,
      }),
      Animated.timing(countdownProgress, {
        toValue: 0,
        duration: 420,
        delay: 260,
        useNativeDriver: true,
      }),
    ]).start();
  }, [countdownProgress, countdownSecond, shouldShowCountdown]);

  return (
    <View pointerEvents="none" style={styles.layer} testID="fx-layer">
      {lastScoreEvent ? (
        <Animated.View
          style={[
            styles.comboBurst,
            isCombo ? styles.comboBurstHot : null,
            hasTimeBonus ? styles.comboBurstTimed : null,
            {
              opacity: progress,
              transform: [
                {
                  scale: progress.interpolate({
                    inputRange: [0, 0.35, 1],
                    outputRange: [0.7, 1.04 + intensity * 0.04, 1],
                  }),
                },
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [22, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.comboKicker}>{isCombo ? `COMBO ${lastScoreEvent.comboLevel}` : `STEP ${lastScoreEvent.roundIndex}`}</Text>
          {isCombo ? <Text style={styles.comboMultiplier}>{`x${lastScoreEvent.comboMultiplier}`}</Text> : null}
          {hasTimeBonus ? <Text style={styles.timeBonus}>{`TIME x${lastScoreEvent.timeMultiplier}`}</Text> : null}
          <Text style={[styles.comboScore, isCombo || hasTimeBonus ? styles.comboScoreHot : null]}>
            {`+${lastScoreEvent.scoreDelta}`}
          </Text>
        </Animated.View>
      ) : null}
      {lastMilestone ? (
        <Animated.View
          style={[
            styles.milestoneBurst,
            isTargetMilestone ? styles.milestoneTarget : null,
            {
              opacity: progress,
              transform: [
                {
                  scale: progress.interpolate({
                    inputRange: [0, 0.4, 1],
                    outputRange: [0.7, 1.18, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.milestoneKicker}>{isTargetMilestone ? "TARGET BREACHED" : "MILESTONE"}</Text>
          <Text style={styles.milestoneValue}>{lastMilestone.value}</Text>
        </Animated.View>
      ) : null}
      {shouldShowCountdown ? (
        <Animated.View
          style={[
            styles.countdownBurst,
            {
              opacity: countdownProgress,
              transform: [
                {
                  scale: countdownProgress.interpolate({
                    inputRange: [0, 0.4, 1],
                    outputRange: [0.55, 1.28, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.countdownText}>{countdownSecond}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.lg,
  },
  comboBurst: {
    minWidth: 148,
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "rgba(255, 245, 198, 0.85)",
    backgroundColor: "rgba(11, 9, 8, 0.84)",
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    shadowColor: "#ffd166",
    shadowOpacity: 0.55,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 24,
    elevation: 18,
  },
  comboBurstHot: {
    minWidth: 180,
    borderRadius: 22,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
  },
  comboBurstTimed: {
    borderColor: "rgba(83, 226, 255, 0.9)",
    shadowColor: "#53e2ff",
  },
  comboKicker: {
    color: theme.colors.accentSoft,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1,
  },
  comboMultiplier: {
    color: theme.colors.textPrimary,
    fontSize: 56,
    lineHeight: 62,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  comboScore: {
    color: theme.colors.success,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  comboScoreHot: {
    fontSize: 18,
    lineHeight: 24,
  },
  timeBonus: {
    color: theme.colors.accentCool,
    fontSize: 16,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  countdownBurst: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 3,
    borderColor: "rgba(255, 106, 61, 0.95)",
    backgroundColor: "rgba(10, 8, 7, 0.74)",
    shadowColor: "#ff6a3d",
    shadowOpacity: 0.7,
    shadowOffset: { width: 0, height: 14 },
    shadowRadius: 30,
    elevation: 22,
  },
  milestoneBurst: {
    position: "absolute",
    top: "18%",
    minWidth: 190,
    alignItems: "center",
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "rgba(127, 231, 255, 0.72)",
    backgroundColor: "rgba(3, 20, 28, 0.9)",
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    shadowColor: "#7fe7ff",
    shadowOpacity: 0.6,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 26,
  },
  milestoneTarget: {
    borderColor: "rgba(255, 122, 47, 0.86)",
    backgroundColor: "rgba(40, 10, 4, 0.92)",
    shadowColor: "#ff7a2f",
  },
  milestoneKicker: {
    color: theme.colors.accentSoft,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  milestoneValue: {
    color: theme.colors.textPrimary,
    fontSize: 38,
    lineHeight: 42,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  countdownText: {
    color: theme.colors.textPrimary,
    fontSize: 72,
    lineHeight: 78,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
});
