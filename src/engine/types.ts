export type TileValue = number;

export type Cell = TileValue | null;

export type Board = Cell[][];

export type SessionPhase =
  | "ready"
  | "spawning"
  | "aiming"
  | "dropping"
  | "resolving"
  | "refill"
  | "checkEnd"
  | "gameOver";

export type EffectEvent =
  | {
      type: "spawn";
      value: TileValue;
    }
  | {
      type: "merge";
      row: number;
      column: number;
      value: TileValue;
    }
  | {
      type: "combo";
      comboLevel: number;
    };
