export type TileValue =
  | 2
  | 4
  | 8
  | 16
  | 32
  | 64
  | 128
  | 256
  | 512
  | 1024
  | 2048;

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
      row: number;
      column: number;
      value: TileValue;
    }
  | {
      type: "move";
      fromRow: number;
      fromColumn: number;
      toRow: number;
      toColumn: number;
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
