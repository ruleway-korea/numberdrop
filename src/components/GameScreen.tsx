import { useCallback, useEffect, useState } from "react";
import { ImageBackground, StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Board } from "@/components/Board";
import { CountdownOverlay } from "@/components/CountdownOverlay";
import { FXLayer } from "@/components/FXLayer";
import { HowToPlaySheet } from "@/components/HowToPlaySheet";
import { HUD } from "@/components/HUD";
import { ResultModal } from "@/components/ResultModal";
import { StartOverlay } from "@/components/StartOverlay";
import { theme } from "@/constants/theme";
import { useGameActions } from "@/features/game/useGameActions";
import { useGameFeedback } from "@/features/game/useGameFeedback";
import { useGhostColumn } from "@/features/game/useGhostColumn";
import { useGameStore } from "@/store/gameStore";

export function GameScreen() {
  const [helpVisible, setHelpVisible] = useState(false);
  const [coachVisible, setCoachVisible] = useState(true);
  const [startCue, setStartCue] = useState<"3" | "2" | "1" | "GO" | null>(null);
  const phase = useGameStore((state) => state.phase);
  const score = useGameStore((state) => state.score);
  const bestScore = useGameStore((state) => state.bestScore);
  const currentBlock = useGameStore((state) => state.currentBlock);
  const currentPowerTile = useGameStore((state) => state.currentPowerTile);
  const nextQueue = useGameStore((state) => state.nextQueue);
  const board = useGameStore((state) => state.board);
  const reactorEnergy = useGameStore((state) => state.reactorEnergy);
  const selectedColumn = useGameStore((state) => state.selectedColumn);
  const pendingMergeRoundCount = useGameStore((state) => state.pendingMergeRounds.length);
  const hydrateBestScore = useGameStore((state) => state.hydrateBestScore);
  const tickClock = useGameStore((state) => state.tickClock);
  const playNextMergeRound = useGameStore((state) => state.playNextMergeRound);
  const { startRun, restart, commitDrop, setSelectedColumn } = useGameActions();
  const ghost = useGhostColumn();
  const { height, width } = useWindowDimensions();
  const { primeAudio } = useGameFeedback();
  const isStarting = startCue !== null;
  const compactLayout = height < 760 || width < 370;
  const bestTile = Math.max(0, ...board.flat().filter((value): value is number => value !== null));

  useEffect(() => {
    if (bestScore === 0) {
      void hydrateBestScore();
    }
  }, [bestScore, hydrateBestScore]);

  const playStartCountdown = useCallback(() => {
    if (isStarting) {
      return;
    }

    primeAudio();
    setCoachVisible(false);
    setHelpVisible(false);
    setStartCue("3");
  }, [isStarting, primeAudio]);

  const handleRestart = useCallback(() => {
    primeAudio();
    restart();
    setCoachVisible(false);
    setHelpVisible(false);
    setStartCue("3");
  }, [primeAudio, restart]);

  useEffect(() => {
    if (startCue === null) {
      return undefined;
    }

    const cueOrder = ["3", "2", "1", "GO"] as const;
    const currentIndex = cueOrder.indexOf(startCue);
    const timeoutId = setTimeout(() => {
      if (currentIndex < cueOrder.length - 1) {
        setStartCue(cueOrder[currentIndex + 1]);
        return;
      }

      setStartCue(null);
      startRun();
    }, startCue === "GO" ? 520 : 720);

    return () => clearTimeout(timeoutId);
  }, [startCue, startRun]);

  useEffect(() => {
    if (phase !== "aiming") {
      return undefined;
    }

    tickClock();
    const intervalId = setInterval(() => tickClock(), 1_000);

    return () => clearInterval(intervalId);
  }, [phase, tickClock]);

  useEffect(() => {
    if (phase !== "resolving" || pendingMergeRoundCount === 0) {
      return undefined;
    }

    const timeoutId = setTimeout(() => playNextMergeRound(), 450);

    return () => clearTimeout(timeoutId);
  }, [pendingMergeRoundCount, phase, playNextMergeRound]);

  return (
    <SafeAreaView edges={["top", "bottom", "left", "right"]} style={styles.safeArea}>
      <ImageBackground
        source={require("../../assets/images/numberdrop-arena-bg.png")}
        resizeMode="cover"
        style={styles.backgroundImage}
        imageStyle={styles.backgroundImageAsset}
      >
        <View pointerEvents="none" style={styles.scrim} />
        <View style={[styles.content, compactLayout ? styles.contentCompact : null]}>
          <HUD
            score={score}
            bestScore={bestScore}
            currentBlock={currentBlock}
            currentPowerTile={currentPowerTile}
            nextQueue={nextQueue}
            reactorEnergy={reactorEnergy}
            bestTile={bestTile}
            compact={compactLayout}
            onOpenHelp={() => setHelpVisible(true)}
            onRestart={handleRestart}
          />
          <Board
            ghostColumn={ghost.column}
            ghostRow={ghost.row}
            ghostLabel={ghost.label}
            compact={compactLayout}
            onSelectColumn={setSelectedColumn}
            onCommitColumn={commitDrop}
          />
        </View>
        <FXLayer />
        {coachVisible ? <StartOverlay onStart={playStartCountdown} /> : null}
        {isStarting && startCue ? <CountdownOverlay cue={startCue} /> : null}
        <HowToPlaySheet visible={helpVisible} onClose={() => setHelpVisible(false)} />
        <ResultModal
          visible={phase === "gameOver" && !isStarting}
          score={score}
          bestScore={bestScore}
          onRestart={handleRestart}
        />
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  backgroundImage: {
    flex: 1,
  },
  backgroundImageAsset: {
    opacity: 0.86,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(1, 7, 12, 0.38)",
  },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
    gap: theme.spacing.sm,
    padding: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
  },
  contentCompact: {
    gap: theme.spacing.xs,
    padding: theme.spacing.xs,
  },
});
