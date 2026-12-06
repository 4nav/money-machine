import { BUILDING_IDS } from "./constants";
import { hasEffect } from "./effects";
import { priceLevel, realValue } from "./inflation";
import { addLog } from "./log";
import type { GameState } from "./types";
import { UPGRADES } from "./upgrades";
import { TARGET_REAL_WEALTH } from "./constants";

interface Achievement {
  id: string;
  name: string;
  line: string;
  test: (s: GameState) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "firstPrint",
    name: "First Counterfeit",
    line: "THE FIRST OF MANY. LEGALLY DISTINCT FROM CRIME",
    test: (s) => s.moneySupply >= 1,
  },
  {
    id: "smallBusiness",
    name: "Small Business",
    line: "TEN MACHINES. THE NEIGHBORS HAVE QUESTIONS",
    test: (s) => BUILDING_IDS.reduce((n, id) => n + s.buildings[id], 0) >= 10,
  },
  {
    id: "rnd",
    name: "R&D Department",
    line: "A DEPARTMENT WITH A BUDGET AND NO IDEAS",
    test: (s) => s.upgrades.length >= 1,
  },
  {
    id: "diversified",
    name: "Diversified Portfolio",
    line: "EVERY KIND OF MACHINE. NOT EVERY KIND OF PLAN",
    test: (s) => BUILDING_IDS.every((id) => s.buildings[id] > 0),
  },
  {
    id: "sixFigures",
    name: "Six Figures",
    line: "SIX ZEROES. NOT ONE OF THEM WORTH ANYTHING",
    test: (s) => s.moneySupply >= 100_000,
  },
  {
    id: "millionOnPaper",
    name: "Millionaire (On Paper)",
    line: "THE PAPER IS DOING MOST OF THE WORK",
    test: (s) => s.moneySupply >= 1_000_000,
  },
  {
    id: "priceX2",
    name: "Prices x2, No Comment",
    line: "OFFICIAL RESPONSE: NO COMMENT",
    test: (s) => priceLevel(s.inflation) >= 2,
  },
  {
    id: "policyWonk",
    name: "Policy Wonk",
    line: "A DECISION WAS MADE. IT MAY HAVE BEEN A DECISION",
    test: (s) =>
      hasEffect(s, "rateHike") || s.cooldowns.stabilization !== undefined,
  },
  {
    id: "hyperSurvivor",
    name: "Survived Hyperinflation",
    line: "YOUR CURRENCY IS A STORY YOU TELL AT PARTIES",
    test: (s) =>
      s.unlocked.includes("hyper:seen") && !hasEffect(s, "hyperinflation"),
  },
  {
    id: "newCurrency",
    name: "New Currency, Who Dis",
    line: "THE OLD MONEY IS WALLPAPER NOW",
    test: (s) => s.redenomBonus > 0,
  },
  {
    id: "allUpgrades",
    name: "Fully Upgraded",
    line: "NOTHING LEFT TO IMPROVE. EXCEPT EVERYTHING",
    test: (s) => UPGRADES.every((u) => s.upgrades.includes(u.id)),
  },
  {
    id: "realMoney",
    name: "Real Money",
    line: "WORTH SOMETHING, TECHNICALLY",
    test: (s) => realValue(s.cash, s.inflation) >= TARGET_REAL_WEALTH,
  },
];

const key = (id: string) => `ach:${id}`;

export const achievementCount = (s: GameState) =>
  ACHIEVEMENTS.filter((a) => s.unlocked.includes(key(a.id))).length;

export function checkAchievements(state: GameState, now: number): GameState {
  let next = state;
  for (const a of ACHIEVEMENTS) {
    if (next.unlocked.includes(key(a.id)) || !a.test(next)) continue;
    next = addLog(
      { ...next, unlocked: [...next.unlocked, key(a.id)] },
      now,
      `ACHIEVEMENT UNLOCKED: ${a.name.toUpperCase()}. ${a.line}`,
      "info",
    );
  }
  return next;
}
