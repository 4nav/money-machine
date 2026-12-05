import { OFFLINE_CAP_MS, OFFLINE_STEP_MS } from "./constants";
import { applyPrinted, productionRate } from "./economy";
import type { GameState } from "./types";
import { announce } from "./log";
export function tick(state: GameState, now: number): GameState {
  const dt = (now - state.lastTick) / 1000;
  if (dt <= 0) return state;
  const next = applyPrinted(state, productionRate(state) * dt, dt);
  return announce({ ...next, lastTick: now }, now);
}

export function catchUp(state: GameState, now: number): GameState {
  const end = Math.min(now, state.lastTick + OFFLINE_CAP_MS);
  let cur = state;
  while (cur.lastTick < end) {
    cur = tick(cur, Math.min(cur.lastTick + OFFLINE_STEP_MS, end));
  }
  return { ...cur, lastTick: now };
}
