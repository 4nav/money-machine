export type BuildingId =
  | "handPress"
  | "industrialPrinter"
  | "printFactory"
  | "foreignMint"
  | "commercialBank"
  | "treasury"
  | "centralBank";

export interface ActiveEffect {
  id: string;
  end: number;
  data?: Record<string, number | string>;
}

export interface LogEntry {
  t: number;
  text: string;
  level: "info" | "warning" | "crisis";
}

export interface GameState {
  version: number;
  cash: number;
  moneySupply: number;
  inflation: number;
  buildings: Record<BuildingId, number>;
  upgrades: string[];
  unlocked: string[];
  effects: ActiveEffect[];
  cooldowns: Record<string, number>;
  eventLog: LogEntry[];
  lastTick: number;
  redenomBonus: number;
}

export type PolicyId = "rateHike" | "stabilization";
