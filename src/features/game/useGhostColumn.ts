import { resolveDropRow } from "@/engine/drop";
import { useGameStore } from "@/store/gameStore";

export function useGhostColumn() {
  const column = useGameStore((state) => state.selectedColumn);
  const row = useGameStore((state) => resolveDropRow(state.board, state.selectedColumn));

  return {
    column,
    row,
    label: `Column ${column + 1}`,
  };
}
