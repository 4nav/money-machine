import type { BuildingId, GameState } from "./types";

export const SAVE_VERSION = 1;

export const BUILDINGS: Record<
  BuildingId,
  { name: string; baseCost: number; baseProduction: number }
> = {
  handPress: { name: "Hand Press", baseCost: 50, baseProduction: 1 },
  industrialPrinter: {
    name: "Industrial Printer",
    baseCost: 600,
    baseProduction: 8,
  },
  printFactory: { name: "Print Factory", baseCost: 7_500, baseProduction: 50 },
  commercialBank: {
    name: "Commercial Bank",
    baseCost: 75_000,
    baseProduction: 250,
  },
  foreignMint: {
    name: "Foreign Mint",
    baseCost: 25_000,
    baseProduction: 100,
  },

  treasury: {
    name: "Treasury Department",
    baseCost: 250_000,
    baseProduction: 400,
  },
  centralBank: {
    name: "Central Bank",
    baseCost: 750_000,
    baseProduction: 1_000,
  },
};

export const BUILDING_IDS = Object.keys(BUILDINGS) as BuildingId[];

export const COST_GROWTH = 1.15;
export const CLICK_BASE = 1;
export const CLICK_INCOME_SHARE = 0.05;

export const INFLATION_K = 9.0;
export const INFLATION_DECAY = 0.01;
export const INFLATION_M0 = 250_000;
export const INFLATION_M_CAP = 100_000_000;

export const OFFLINE_CAP_MS = 30 * 60 * 1000;
export const OFFLINE_STEP_MS = 10_000;

export function createInitialState(now: number): GameState {
  return {
    version: SAVE_VERSION,
    redenomBonus: 0,
    cash: 0,
    moneySupply: 0,
    inflation: 0,
    buildings: {
      handPress: 0,
      industrialPrinter: 0,
      foreignMint: 0,
      printFactory: 0,
      commercialBank: 0,
      treasury: 0,
      centralBank: 0,
    },
    upgrades: [],
    unlocked: [],
    effects: [],
    cooldowns: {},
    eventLog: [
      {
        t: now,
        text: "MINT.EXE ONLINE. PRESSES AWAIT YOUR ORDERS",
        level: "info",
      },
    ],
    lastTick: now,
  };
}

export const POLICY_UNLOCK_SUPPLY = 30_000;
export const RATE_HIKE_COST_SECONDS = 15;
export const RATE_HIKE_DURATION_MS = 60_000;
export const RATE_HIKE_INFLATION_MULT = 0.5;
export const RATE_HIKE_PRODUCTION_MULT = 0.9;

export const STABILIZE_COST_SECONDS = 30;
export const STABILIZE_FACTOR = 0.5;
export const STABILIZE_COOLDOWN_MS = 120_000;

export const BUILDING_UNLOCK_SUPPLY: Record<BuildingId, number> = {
  handPress: 0,
  industrialPrinter: 500,
  printFactory: 5_000,
  foreignMint: 12_000,
  commercialBank: 25_000,
  treasury: 150_000,
  centralBank: 500_000,
};

export const TARGET_REAL_WEALTH = 1_000_000;

export const HYPER_LEVEL = 4;
export const HYPER_RELEASE_LEVEL = 3;
export const HYPER_PRODUCTION_MULT = 0.5;
export const REDENOM_MIN_SUPPLY = 1_000_000;
export const REDENOM_GAIN = 0.25;
export const REDENOM_GAIN_EMERGENCY = 0.5;
