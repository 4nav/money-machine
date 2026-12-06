import {
  REDENOM_GAIN,
  REDENOM_GAIN_EMERGENCY,
  REDENOM_MIN_SUPPLY,
  createInitialState,
} from "./constants";
import { hasEffect } from "./effects";
import { addLog } from "./log";
import type { GameState } from "./types";

export const canRedenominate = (state: GameState) =>
  state.moneySupply >= REDENOM_MIN_SUPPLY;

export const isEmergency = (state: GameState) =>
  hasEffect(state, "hyperinflation");

export const redenomGain = (state: GameState) =>
  isEmergency(state) ? REDENOM_GAIN_EMERGENCY : REDENOM_GAIN;

export function redenominate(state: GameState, now: number): GameState {
  if (!canRedenominate(state)) return state;

  const gain = redenomGain(state);
  const pct = Math.round(100 * gain);
  const text = isEmergency(state)
    ? `EMERGENCY REDENOMINATION. THE OLD MONEY IS NOW WALLPAPER. PRODUCTION +${pct}% FOREVER`
    : `CURRENCY REDENOMINATED. ZEROES REMOVED. NOBODY FEELS RICHER. PRODUCTION +${pct}% FOREVER`;

  return addLog(
    {
      ...createInitialState(now),
      redenomBonus: state.redenomBonus + gain,
      eventLog: state.eventLog,

      unlocked: state.unlocked.filter(
        (k) => !k.startsWith("price:") && k !== "win",
      ),
    },
    now,
    text,
    isEmergency(state) ? "warning" : "info",
  );
}
