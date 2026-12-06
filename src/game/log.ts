import { TARGET_REAL_WEALTH } from "./constants";
import { priceLevel, realValue } from "./inflation";
import type { BuildingId, GameState, LogEntry } from "./types";

const LOG_CAP = 50;

type Level = LogEntry["level"];

export function addLog(
  state: GameState,
  t: number,
  text: string,
  level: Level = "info",
): GameState {
  return {
    ...state,
    eventLog: [{ t, text, level }, ...state.eventLog].slice(0, LOG_CAP),
  };
}

export const BUY_LINES: Record<BuildingId, (n: number) => string> = {
  handPress: (n) =>
    `HAND PRESS NO. ${n} COMMISSIONED. THE UNION HAS BEEN INFORMED.`,
  industrialPrinter: (n) =>
    `INDUSTRIAL PRINTER NO. ${n} ONLINE. NOISE COMPLAINTS DENIED`,
  printFactory: (n) =>
    `PRINT FACTORY NO. ${n} OPENED. RIBBON CUTTING HELD IN CASH`,
  foreignMint: (n) =>
    `FOREIGN MINT NO. ${n} OPENED. THE HOST COUNTRY IS NOT AMUSED`,
  commercialBank: (n) =>
    `COMMERCIAL BANK NO. ${n} CHARTERED. DEPOSITS? WHAT ARE THOSE?`,
  treasury: (n) =>
    `TREASURY DEPT NO ${n} FORMED. IT WILL SOON REQUIRE A SUBCOMMITTEE.`,
  centralBank: (n) =>
    `CENTRAL BANK NO. ${n} ESTABLISHED. INDEPENDENT OF EVERYONE BUT YOU`,
};

const MILESTONES: { at: number; text: string }[] = [
  { at: 500, text: "INDUSTRIALIZATION APPROVED" },
  { at: 5_000, text: "PRINT FACTORIES AUTHORIZED" },
  { at: 12_000, text: "OVERSEAS MINTING TREATY SIGNED. NOBODY READ IT." },
  { at: 25_000, text: "COMMERCIAL BANKING LICENSE ISSUED" },
  { at: 30_000, text: "MONETARY POLICY OFFICE OPENED" },
  { at: 150_000, text: "TREASURY DEPARTMENT CREATED. BUDGET: YES" },
  { at: 500_000, text: "CENTRAL BANK ESTABLISHED" },
];

const PRICE_LEVELS: { at: number; text: string; level: Level }[] = [
  {
    at: 1.1,
    text: "PRICES UP 10%. MINISTRY CALLS IT TRANSITORY",
    level: "info",
  },
  {
    at: 1.5,
    text: "PRICE LEVEL X1.50. CITIZENS ADVISED TO BUY EARLIER",
    level: "warning",
  },
  {
    at: 2,
    text: "PRICE LEVEL X2.00. CURRENCY HALVED. OFFICIAL RESPONSE: NO COMMENT",
    level: "warning",
  },
  {
    at: 3,
    text: "PRICE LEVEL X3.00. BREAD NOW PRICED IN BRICKS OF CASH",
    level: "crisis",
  },
];

export function announce(state: GameState, now: number): GameState {
  let next = state;

  const go = (key: string, text: string, level: Level) => {
    if (next.unlocked.includes(key)) return;
    next = addLog(
      { ...next, unlocked: [...next.unlocked, key] },
      now,
      text,
      level,
    );
  };

  for (const m of MILESTONES) {
    if (state.moneySupply >= m.at) go(`milestone:${m.at}`, m.text, "info");
  }
  const level = priceLevel(state.inflation);
  for (const p of PRICE_LEVELS) {
    if (level >= p.at) go(`price:${p.at}`, p.text, p.level);
  }

  if (realValue(state.cash, state.inflation) >= TARGET_REAL_WEALTH) {
    go(
      "win",
      "OBJECTIVE COMPLETE. YOUR CURRENCY IS NOW INTERNATIONALLY RECOGNIZED",
      "info",
    );
  }

  return next;
}
