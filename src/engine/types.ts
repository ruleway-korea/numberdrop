export type TileValue = number;

export type PowerTileKind = "pulse" | "blast" | "time";

export type Cell = TileValue | null;

export type Board = Cell[][];

export type SessionPhase =
  | "ready"
  | "countdown"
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
  currentPowerTile?: PowerTileKind | null;
  nextQueue: [TileValue, ...TileValue[]];
  spawnWeights?: Partial<Record<TileValue, number>>;
  random: () => number;
};

export type TurnResult = {
  board: Board;
  dropBoard: Board;
  scoreDelta: number;
  comboLevel: number;
  currentBlock: TileValue;
  nextQueue: [TileValue, ...TileValue[]];
  effects: EffectEvent[];
  powerEffect: PowerTileKind | null;
  timeBonusMs: number;
  rounds: Array<{
    board: Board;
    roundIndex: number;
    comboMultiplier: number;
    baseScore: number;
    scoreDelta: number;
    effects: EffectEvent[];
  }>;
  invalidMove: boolean;
  gameOver: boolean;
};
