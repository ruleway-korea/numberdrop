import { resolveDropRow } from "@/engine/drop";
import { useGameStore } from "@/store/gameStore";

export function useGhostColumn() {
  return useGameStore((state) => ({
    column: state.selectedColumn,
    row: resolveDropRow(state.board, state.selectedColumn),
  }));
}
