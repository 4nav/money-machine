import { OFFLINE_CAP_MS, OFFLINE_STEP_MS } from "./constants";
import { applyPrinted, productionRate } from "./economy";
import type { GameState } from "./types";
import { announce, addLog } from "./log";
import { updateHyperInflation } from "./hyperinflation";
import { checkAchievements } from "./achievements";

const valid = (v: number) => Number.isFinite(v) && v >= 0;
const ERROR_LINE = "ARITHMETIC ERROR DETECTED. BOOKS ADJUSTED BY DECREE";

function sanitize(next: GameState, prev: GameState, now: number): GameState {
  if (valid(next.cash) && valid(next.moneySupply) && valid(next.inflation)) {
    return next;
  }

  const fixed = {
    ...next,
    cash: valid(next.cash) ? next.cash : prev.cash,
    moneySupply: valid(next.moneySupply) ? next.moneySupply : prev.moneySupply,
    inflation: valid(next.inflation) ? next.inflation : prev.inflation,
  };

  return fixed.eventLog[0]?.text === ERROR_LINE
    ? fixed
    : addLog(fixed, now, ERROR_LINE, "warning");
}

export function tick(state: GameState, now: number): GameState {
  const dt = (now - state.lastTick) / 1000;
  if (dt <= 0) return state;
  const expired = state.effects.filter((e) => e.end <= now);

  let live = expired.length
    ? { ...state, effects: state.effects.filter((e) => e.end > now) }
    : state;

  const LAPSE: Record<string, string> = {
    rateHike: "RATE HIKE LAPSED. ECONOMY RESUMES NORMAL PANIC.",
    boom: "ECONOMIC BOOM OVER. THE PARTY WAS CATERED BY DEBT",
    confidence:
      "CONFIDENCE PARTIALLY RESTORED. CITIZENS BELIEVE IN PAPER SUPREMACY AGAIN",
    frenzy: "PRINTING FRENZY OVER. THE INTERNS NEED TO LIE DOWN",
  };

  for (const e of expired) {
    const line = e.id.startsWith("malfunctions")
      ? "REPAIRS COMPLETE. THE MACHINE FORGIVES YOU."
      : LAPSE[e.id];

    if (line) live = addLog(live, now, line);
  }

  const next = applyPrinted(live, productionRate(live) * dt, dt);
  const settled = updateHyperInflation({ ...next, lastTick: now }, now);
  return sanitize(checkAchievements(announce(settled, now), now), state, now);
}

export function catchUp(state: GameState, now: number): GameState {
  const end = Math.min(now, state.lastTick + OFFLINE_CAP_MS);
  let cur = state;
  while (cur.lastTick < end) {
    cur = tick(cur, Math.min(cur.lastTick + OFFLINE_STEP_MS, end));
  }
  return { ...cur, lastTick: now };
}
