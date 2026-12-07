import { hasEffect } from "./effects";
import { addLog } from "./log";
import type { GameState, LogEntry } from "./types";
import { BUILDINGS, BUILDING_IDS } from "./constants";
import { productionRate } from "./economy";
import { formatMoney } from "../format";

const MIN_SUPPLY = 1_000;
const GAP_MS = 60_000;
const CHANCE = 0.25 / 90;

interface EventDef {
  text: string;
  level: LogEntry["level"];
  effect?: { id: string; ms: number };
  apply?: (s: GameState) => GameState;
  custom?: (
    s: GameState,
    now: number,
  ) => { state: GameState; text: string } | null;
}

const EVENTS: EventDef[] = [
  {
    text: "",
    level: "warning",
    custom: (s, now) => {
      const owned = BUILDING_IDS.filter(
        (id) => s.buildings[id] > 0 && !hasEffect(s, `malfunction:${id}`),
      );
      if (!owned.length) return null;
      const id = owned[Math.floor(Math.random() * owned.length)];
      return {
        state: {
          ...s,
          effects: [
            ...s.effects,
            { id: `malfunction:${id}`, end: now + 30_000 },
          ],
        },
        text: `PRINTER MALFUNCTION: ${BUILDINGS[id].name.toUpperCase()} LINE OFFLINE FOR 30S. HAVE YOU TRIED TURNING IT OFF AND ON AGAIN`,
      };
    },
  },
  {
    text: "",
    level: "info",
    custom: (s) => {
      const grant = Math.max(25, productionRate(s) * 45);
      return {
        state: { ...s, cash: s.cash + grant },
        text: `GOVERNMENT GRANT APPROVED FOR UNCLEAR REASONS. +${formatMoney(grant)}`,
      };
    },
  },
  {
    text: "",
    level: "warning",
    custom: (s) => {
      if (s.cash < 100) return null;
      const tax = s.cash * 0.05;
      return {
        state: { ...s, cash: s.cash - tax },
        text: `TAX AUDIT. INSPECTORS TAKE ${formatMoney(tax)} (5% OF CASH), CITING A TECHNICALITY`,
      };
    },
  },
  {
    text: "SHORTAGE RUMORS SPREAD. CITIZENS DEMAND BILLS. PRINT BUTTON X3 FOR 20S",
    level: "info",
    effect: { id: "frenzy", ms: 20_000 },
  },
  {
    text: "ECONOMIC BOOM DECLARED. SUDDENLY, EVERYONE IS A GENIUS",
    level: "info",
    effect: { id: "boom", ms: 45_000 },
  },
  {
    text: "SUPPLY SHOCK. A SHIP IS STUCK SOMEWHERE. PRICES RISE",
    level: "warning",
    apply: (s) => ({ ...s, inflation: s.inflation + 0.15 }),
  },
  {
    text: "PUBLIC CONFIDENCE CRISIS. CITIZENS TRY EATING THEIR SAVINGS",
    level: "crisis",
    effect: { id: "confidence", ms: 30_000 },
  },
];

export function rollEvent(state: GameState, now: number): GameState {
  if (state.moneySupply < MIN_SUPPLY) return state;
  if (now < (state.cooldowns.event ?? 0)) return state;
  if (Math.random() > CHANCE) return state;

  const e = EVENTS[Math.floor(Math.random() * EVENTS.length)];
  if (e.effect && hasEffect(state, e.effect.id)) return state;

  let text = e.text;
  let next = e.apply ? e.apply(state) : state;
  if (e.custom) {
    const res = e.custom(state, now);
    if (!res) return state;
    next = res.state;
    text = res.text;
  }
  if (e.effect) {
    next = {
      ...next,
      effects: [...next.effects, { id: e.effect.id, end: now + e.effect.ms }],
    };
  }
  next = { ...next, cooldowns: { ...next.cooldowns, event: now + GAP_MS } };
  return addLog(next, now, text, e.level);
}
