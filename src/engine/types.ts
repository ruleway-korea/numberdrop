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

export type TurnInput = {
  board: Board;
  column: number;
  currentBlock: TileValue;
  nextQueue: [TileValue, ...TileValue[]];
  random: () => number;
};

export type TurnResult = {
  board: Board;
  scoreDelta: number;
  comboLevel: number;
  currentBlock: TileValue;
  nextQueue: [TileValue, ...TileValue[]];
  effects: EffectEvent[];
  invalidMove: boolean;
  gameOver: boolean;
};
