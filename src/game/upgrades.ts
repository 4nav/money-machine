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
  | "monetaryExpansion"
  | "steadyHands"
  | "assemblyLine"
  | "mandatoryOvertime"
  | "holographicStrips"
  | "exportLicense"
  | "deficitSpending"
  | "treasuryBonds";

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

const UPGRADE_LIST: UpgradeDef[] = [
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
  {
    id: "steadyHands",
    name: "Steady Hands",
    effect: "Printing x1.5",
    target: "click",
    mult: 1.5,
    baseCost: 4_000,
    unlockSupply: 2_000,
    line: "STEADY HANDS TRAINING COMPLETE. A FEW ZEROES MAY BE FABRICATED.",
  },
  {
    id: "assemblyLine",
    name: "Assembly Line",
    effect: "Print Factory x1.25",
    target: "printFactory",
    mult: 1.25,
    baseCost: 15_000,
    unlockSupply: 8_000,
    line: "ASSEMBLY LINE INSTALLED. WORKERS NOW PERFORM ONE TASK, FOREVER",
  },
  {
    id: "mandatoryOvertime",
    name: "Mandatory Overtime",
    effect: "Industrial Printer x2",
    target: "industrialPrinter",
    mult: 22,
    baseCost: 20_000,
    unlockSupply: 12_000,
    line: "OVERTIME IS NOW MANDATORY.",
  },
  {
    id: "holographicStrips",
    name: "Holographic Strips",
    effect: "All production x1.15",
    target: "all",
    mult: 1.15,
    baseCost: 60_000,
    unlockSupply: 40_000,
    line: "HOLOGRAPHIC STRIPS ADDED. COUNTERFEITERS RIOTING.",
  },
  {
    id: "exportLicense",
    name: "Export License",
    effect: "Foreign Mint x1.25",
    target: "foreignMint",
    mult: 1.25,
    baseCost: 120_000,
    unlockSupply: 80_000,
    line: "EXPORT LICENSES GRANTED. YOUR MONEY IS NOW A FOREIGN POLICY",
  },
  {
    id: "deficitSpending",
    name: "Deficit Spending",
    effect: "All production x1.15",
    target: "all",
    mult: 1.15,
    baseCost: 450_000,
    unlockSupply: 300_000,
    line: "DEFICIT SPENDING APPROVED.",
  },
  {
    id: "treasuryBonds",
    name: "Treasury Bonds",
    effect: "Treasury Dept x1.25",
    target: "treasury",
    mult: 1.25,
    baseCost: 1_200_000,
    unlockSupply: 800_000,
    line: "TREASURY BONDS ISSUED. THE FUTURE HAS BEEN SOLD FOR PARTS",
  },
];
export const UPGRADES: UpgradeDef[] = [...UPGRADE_LIST].sort(
  (a, b) => a.unlockSupply - b.unlockSupply,
);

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
