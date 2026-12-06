import {
  POLICY_UNLOCK_SUPPLY,
  RATE_HIKE_COST_SECONDS,
  RATE_HIKE_DURATION_MS,
  RATE_HIKE_INFLATION_MULT,
  RATE_HIKE_PRODUCTION_MULT,
  STABILIZE_COOLDOWN_MS,
  STABILIZE_COST_SECONDS,
  STABILIZE_FACTOR,
} from "./constants";
import { productionRate } from "./economy";
import { addLog } from "./log";
import type { GameState, PolicyId } from "./types";
import { priceLevel } from "./inflation";

export const POLICIES: {
  id: PolicyId;
  name: string;
  effect: (state: GameState) => string;
}[] = [
  {
    id: "rateHike",
    name: "Interest Rate Hike",
    effect: () =>
      `For ${RATE_HIKE_DURATION_MS / 1000}s: printed money raises prices x${RATE_HIKE_INFLATION_MULT} as fast. Income\u00A0x${RATE_HIKE_PRODUCTION_MULT}`,
  },
  {
    id: "stabilization",
    name: "Currency Stabilization",
    effect: (state) => {
      const now = priceLevel(state.inflation);
      const after = priceLevel(state.inflation * STABILIZE_FACTOR);
      const cut = Math.round((1 - after / now) * 100);
      return `Cuts inflation by ${Math.round((1 - STABILIZE_FACTOR) * 100)}% now: price level x${now.toFixed(2)} to x${after.toFixed(2)}, all prices -${cut}%. ${STABILIZE_COOLDOWN_MS / 1000}s cooldown`;
    },
  },
];

export const policiesOpen = (state: GameState) =>
  state.moneySupply >= POLICY_UNLOCK_SUPPLY;

export function policyCost(state: GameState, id: PolicyId): number {
  const seconds =
    id === "rateHike" ? RATE_HIKE_COST_SECONDS : STABILIZE_COST_SECONDS;
  return Math.max(1, productionRate(state) * seconds);
}

export function policyWait(
  state: GameState,
  id: PolicyId,
  now: number,
): number {
  if (id === "rateHike") {
    const active = state.effects.find((e) => e.id === "rateHike");
    return active ? Math.max(0, active.end - now) : 0;
  }
  return Math.max(0, (state.cooldowns.stabilization ?? 0) - now);
}

export function canEnact(state: GameState, id: PolicyId, now: number): boolean {
  return (
    policiesOpen(state) &&
    policyWait(state, id, now) === 0 &&
    state.cash >= policyCost(state, id)
  );
}

export function enactPolicy(
  state: GameState,
  id: PolicyId,
  now: number,
): GameState {
  if (!canEnact(state, id, now)) return state;
  const paid = { ...state, cash: state.cash - policyCost(state, id) };

  if (id === "rateHike") {
    return addLog(
      {
        ...paid,
        effects: [
          ...paid.effects,
          { id: "rateHike", end: now + RATE_HIKE_DURATION_MS },
        ],
      },
      now,
      "INTEREST RATES RAISED. CITIZENS ENCOURAGED TO STOP ENJOYING THINGS",
    );
  }
  return addLog(
    {
      ...paid,
      inflation: paid.inflation * STABILIZE_FACTOR,
      cooldowns: {
        ...paid.cooldowns,
        stabilization: now + STABILIZE_COOLDOWN_MS,
      },
    },
    now,
    "CURRENCY STABILIZED. PRICES REVERT BY DECREE",
  );
}
