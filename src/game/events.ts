import { hasEffect } from "./effects";
import { addLog } from "./log";
import type { GameState, LogEntry } from "./types";

const MIN_SUPPLY = 1_000;
const GAP_MS = 60_000;
const CHANCE = 0.25 / 90;

interface EventDef {
  text: string;
  level: LogEntry["level"];
  effect?: { id: string; ms: number };
  apply?: (s: GameState) => GameState;
}

const EVENTS: EventDef[] = [
  {
    text: "ECONOMIC BOOM DECLARED. SUDDENLY, EVERYONE IS A GENIUS",
    level: "info",
    effect: { id: "boom", ms: 45_000 },
  },

  {
    text: "SUPPLY SHOCK. A STICK IS STUCK SOMEWHERE. PRICES RISE",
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

  let next = e.apply ? e.apply(state) : state;
  if (e.effect) {
    next = {
      ...next,
      effects: [...next.effects, { id: e.effect.id, end: now + e.effect.ms }],
    };
  }
  next = { ...next, cooldowns: { ...next.cooldowns, event: now + GAP_MS } };
  return addLog(next, now, e.text, e.level);
}
