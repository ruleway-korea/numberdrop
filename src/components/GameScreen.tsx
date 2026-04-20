import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActiveBlock } from "@/components/ActiveBlock";
import { Board } from "@/components/Board";
import { FXLayer } from "@/components/FXLayer";
import { HowToPlaySheet } from "@/components/HowToPlaySheet";
import { HUD } from "@/components/HUD";
import { ResultModal } from "@/components/ResultModal";
import { theme } from "@/constants/theme";
import { useGameActions } from "@/features/game/useGameActions";
import { useGhostColumn } from "@/features/game/useGhostColumn";
import { useGameStore } from "@/store/gameStore";

export function GameScreen() {
  const [helpVisible, setHelpVisible] = useState(false);
  const phase = useGameStore((state) => state.phase);
  const score = useGameStore((state) => state.score);
  const bestScore = useGameStore((state) => state.bestScore);
  const currentBlock = useGameStore((state) => state.currentBlock);
  const nextQueue = useGameStore((state) => state.nextQueue);
  const selectedColumn = useGameStore((state) => state.selectedColumn);
  const hydrateBestScore = useGameStore((state) => state.hydrateBestScore);
  const { startRun, restart, commitDrop, setSelectedColumn } = useGameActions();
  const ghost = useGhostColumn();

  useEffect(() => {
    if (bestScore === 0) {
      void hydrateBestScore();
    }
  }, [bestScore, hydrateBestScore]);

  useEffect(() => {
    if (phase === "ready") {
      startRun();
    }
  }, [phase, startRun]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View pointerEvents="none" style={styles.backgroundGlowTop} />
        <View pointerEvents="none" style={styles.backgroundGlowBottom} />
        <HUD score={score} bestScore={bestScore} nextQueue={nextQueue} onOpenHelp={() => setHelpVisible(true)} />
        <ActiveBlock
          currentBlock={currentBlock}
          nextQueue={nextQueue}
          selectedColumn={selectedColumn}
          selectedColumnLabel={ghost.label}
          onDrop={commitDrop}
        />
        <Board
          ghostColumn={ghost.column}
          ghostRow={ghost.row}
          ghostLabel={ghost.label}
          onSelectColumn={setSelectedColumn}
          onCommitColumn={commitDrop}
        />
        <FXLayer />
        <HowToPlaySheet visible={helpVisible} onClose={() => setHelpVisible(false)} />
        <ResultModal
          visible={phase === "gameOver"}
          score={score}
          bestScore={bestScore}
          onRestart={restart}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    gap: theme.spacing.lg,
    padding: theme.spacing.lg,
    position: "relative",
    backgroundColor: theme.colors.background,
  },
  backgroundGlowTop: {
    position: "absolute",
    top: -120,
    left: -60,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(255, 151, 72, 0.12)",
  },
  backgroundGlowBottom: {
    position: "absolute",
    right: -80,
    top: 80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(255, 188, 99, 0.08)",
  },
});
