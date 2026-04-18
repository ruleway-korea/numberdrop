import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Board } from "@/components/Board";
import { ActiveBlock } from "@/components/ActiveBlock";
import { HUD } from "@/components/HUD";
import { theme } from "@/constants/theme";
import { useGameActions } from "@/features/game/useGameActions";
import { useGhostColumn } from "@/features/game/useGhostColumn";
import { useGameStore } from "@/store/gameStore";

export function GameScreen() {
  const score = useGameStore((state) => state.score);
  const bestScore = useGameStore((state) => state.bestScore);
  const currentBlock = useGameStore((state) => state.currentBlock);
  const nextQueue = useGameStore((state) => state.nextQueue);
  const selectedColumn = useGameStore((state) => state.selectedColumn);
  const { startRun, commitDrop, setSelectedColumn } = useGameActions();
  const ghost = useGhostColumn();

  useEffect(() => {
    startRun();
  }, [startRun]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <HUD score={score} bestScore={bestScore} nextQueue={nextQueue} />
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
  },
});
