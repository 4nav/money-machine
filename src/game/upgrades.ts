import { priceLevel } from "./inflation";
import { addLog } from "./log";
import type { BuildingId, GameState } from "./types";

export type UpgradeId =
  | "betterInk"
  | "fasterPresses"
  | "industrialEfficiency"
  | "nightShifts"
  | "bulkPrinting"
  | "automatedAccounting"
  | "highSpeedCurrency"
  | "monetaryExpansion";

export type UpgradeTarget = "click" | "all" | BuildingId;

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  effect: string;
  target: UpgradeTarget;
  mult: number;
  baseCost: number;
  unlockSupply: number;
  line: string;
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: "betterInk",
    name: "Better Ink",
    effect: "Printing x1.25",
    target: "click",
    mult: 1.25,
    baseCost: 200,
    unlockSupply: 100,
    line: "BETTER INK PURCHASED. THE BILLS LOOK ALMOST REAL",
  },
  {
    id: "fasterPresses",
    name: "Faster Presses",
    effect: "Hand Press x1.25",
    target: "handPress",
    mult: 1.25,
    baseCost: 500,
    unlockSupply: 250,
    line: "HAND PRESSES OILED. WORKERS WERE NOT CONSULTED",
  },
  {
    id: "industrialEfficiency",
    name: "Industrial Efficiency",
    effect: "Industrial Printer x1.25",
    target: "industrialPrinter",
    mult: 1.25,
    baseCost: 2_500,
    unlockSupply: 1_500,
    line: "EFFICIENCY STUDY COMPLETE. FINDINGS: PRINT FASTER",
  },
  {
    id: "nightShifts",
    name: "Night Shifts",
    effect: "All production x1.25",
    target: "all",
    mult: 1.25,
    baseCost: 5_000,
    unlockSupply: 3_000,
    line: "NIGHT SHIFTS INTRODUCED. SLEEP DECLARED OPTIONAL",
  },
  {
    id: "bulkPrinting",
    name: "Bulk Printing",
    effect: "All production x1.5",
    target: "all",
    mult: 1.5,
    baseCost: 20_000,
    unlockSupply: 10_000,
    line: "BULK PRINTING AUTHORIZED. QUANTITY HAS BECOME A QUALITY",
  },
  {
    id: "automatedAccounting",
    name: "Automated Accounting",
    effect: "Commercial Bank x1.25",
    target: "commercialBank",
    mult: 1.25,
    baseCost: 50_000,
    unlockSupply: 25_000,
    line: "ACCOUNTING AUTOMATED. THE BOOKS NOW BALANCE THEMSELVES",
  },
  {
    id: "highSpeedCurrency",
    name: "High-Speed Currency",
    effect: "All production x1.5",
    target: "all",
    mult: 1.5,
    baseCost: 200_000,
    unlockSupply: 100_000,
    line: "HIGH-SPEED CURRENCY ONLINE. INK NO LONGER HAS TIME TO DRY",
  },
  {
    id: "monetaryExpansion",
    name: "Monetary Expansion",
    effect: "All production x2",
    target: "all",
    mult: 2,
    baseCost: 1_000_000,
    unlockSupply: 500_000,
    line: "MONETARY EXPANSION DECLARED. NUMBERS ARE NOW A FORM OF SPEECH",
  },
];

export const hasUpgrade = (state: GameState, id: UpgradeId) =>
  state.upgrades.includes(id);

export const upgradeMult = (state: GameState, target: UpgradeTarget) =>
  UPGRADES.reduce(
    (m, u) => (u.target === target && hasUpgrade(state, u.id) ? m * u.mult : m),
    1,
  );

export const upgradeCost = (state: GameState, u: UpgradeDef) =>
  u.baseCost * priceLevel(state.inflation);

export const upgradeAvailable = (state: GameState, u: UpgradeDef) =>
  !hasUpgrade(state, u.id) && state.moneySupply >= u.unlockSupply;

export function buyUpgrade(state: GameState, id: UpgradeId): GameState {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u || !upgradeAvailable(state, u)) return state;
  const cost = upgradeCost(state, u);
  if (state.cash < cost) return state;
  return addLog(
    { ...state, cash: state.cash - cost, upgrades: [...state.upgrades, u.id] },
    state.lastTick,
    u.line,
  );
}
