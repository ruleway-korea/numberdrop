import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Board } from "@/components/Board";
import { ActiveBlock } from "@/components/ActiveBlock";
import { FXLayer } from "@/components/FXLayer";
import { HUD } from "@/components/HUD";
import { HowToPlaySheet } from "@/components/HowToPlaySheet";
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
  },
});
