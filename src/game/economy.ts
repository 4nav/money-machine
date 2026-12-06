import {
  BUILDINGS,
  BUILDING_IDS,
  BUILDING_UNLOCK_SUPPLY,
  CLICK_BASE,
  CLICK_INCOME_SHARE,
  COST_GROWTH,
} from "./constants";
import { priceLevel, stepInflation } from "./inflation";
import type { BuildingId, GameState } from "./types";
import { BUY_LINES, addLog } from "./log";
import { inflationMult, productionMult, clickMult, hasEffect } from "./effects";
import { upgradeMult } from "./upgrades";

export function buildingCost(state: GameState, id: BuildingId): number {
  return (
    BUILDINGS[id].baseCost *
    COST_GROWTH ** state.buildings[id] *
    priceLevel(state.inflation)
  );
}

export const buildingUnlocked = (state: GameState, id: BuildingId) =>
  state.moneySupply >= BUILDING_UNLOCK_SUPPLY[id];

export function productionRate(state: GameState): number {
  const base = BUILDING_IDS.reduce(
    (sum, id) =>
      sum +
      (hasEffect(state, `malfunction:${id}`)
        ? 0
        : state.buildings[id] *
          BUILDINGS[id].baseProduction *
          upgradeMult(state, id)),
    0,
  );

  return base * upgradeMult(state, "all") * productionMult(state);
}

export function applyPrinted(
  state: GameState,
  printed: number,
  dt: number,
): GameState {
  if (printed <= 0 && dt <= 0) return state;
  const moneySupply = state.moneySupply + printed;
  return {
    ...state,
    cash: state.cash + printed,
    moneySupply,
    inflation: stepInflation(
      state.inflation,
      printed,
      moneySupply,
      dt,
      inflationMult(state),
    ),
  };
}

export function clickValue(state: GameState): number {
  return (
    (CLICK_BASE + productionRate(state) * CLICK_INCOME_SHARE) *
    upgradeMult(state, "click") *
    clickMult(state)
  );
}

export function print(state: GameState): GameState {
  return applyPrinted(state, clickValue(state), 0);
}

export function buy(state: GameState, id: BuildingId): GameState {
  if (!buildingUnlocked(state, id)) return state;
  const cost = buildingCost(state, id);
  if (state.cash < cost) return state;
  const owned = state.buildings[id] + 1;
  return addLog(
    {
      ...state,
      cash: state.cash - cost,
      buildings: { ...state.buildings, [id]: owned },
    },
    state.lastTick,
    BUY_LINES[id](owned),
  );
}
