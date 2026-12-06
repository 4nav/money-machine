import { HYPER_LEVEL, HYPER_RELEASE_LEVEL } from "./constants";
import { hasEffect } from "./effects";
import { priceLevel } from "./inflation";
import { addLog } from "./log";
import type { GameState } from "./types";

export const HYPER_ID = "hyperinflation";
export const HYPER_SEEN_KEY = "hyper:seen";

const NEVER = Number.MAX_SAFE_INTEGER;

export function updateHyperInflation(state: GameState, now: number): GameState {
  const level = priceLevel(state.inflation);
  const active = hasEffect(state, HYPER_ID);

  if (!active && level >= HYPER_LEVEL) {
    const next = {
      ...state,
      effects: [...state.effects, { id: HYPER_ID, end: NEVER }],
      unlocked: state.unlocked.includes(HYPER_SEEN_KEY)
        ? state.unlocked
        : [...state.unlocked, HYPER_SEEN_KEY],
    };
    return addLog(
      next,
      now,
      "HYPERINFLATION DECLARED. MONEY NOW WEIGHED, NOT COUNTED. PRODUCTION HALVED",
      "crisis",
    );
  }

  if (active && level < HYPER_RELEASE_LEVEL) {
    return addLog(
      { ...state, effects: state.effects.filter((e) => e.id !== HYPER_ID) },
      now,
      "HYPERINFLATION ENDS. ECONOMISTS CLAIM THEY PREDICTED IT",
      "warning",
    );
  }

  return state;
}
