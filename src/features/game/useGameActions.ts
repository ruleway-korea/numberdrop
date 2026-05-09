import { useGameStore } from "@/store/gameStore";

export function useGameActions() {
  const startRun = useGameStore((state) => state.startRun);
  const prepareRun = useGameStore((state) => state.prepareRun);
  const restart = useGameStore((state) => state.restart);
  const commitDrop = useGameStore((state) => state.commitDrop);
  const setSelectedColumn = useGameStore((state) => state.setSelectedColumn);

  return {
    startRun,
    prepareRun,
    restart,
    commitDrop,
    setSelectedColumn,
  };
}
