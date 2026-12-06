import {
  HYPER_PRODUCTION_MULT,
  RATE_HIKE_INFLATION_MULT,
  RATE_HIKE_PRODUCTION_MULT,
} from "./constants";
import type { GameState } from "./types";

export const hasEffect = (state: GameState, id: string) =>
  state.effects.some((e) => e.id === id);

export const inflationMult = (state: GameState) =>
  (hasEffect(state, "rateHike") ? RATE_HIKE_INFLATION_MULT : 1) *
  (hasEffect(state, "confidence") ? 2 : 1);

export const productionMult = (state: GameState) =>
  (hasEffect(state, "rateHike") ? RATE_HIKE_PRODUCTION_MULT : 1) *
  (hasEffect(state, "boom") ? 1.25 : 1) *
  (hasEffect(state, "hyperinflation") ? HYPER_PRODUCTION_MULT : 1) *
  (1 + state.redenomBonus);

export const clickMult = (state: GameState) =>
  hasEffect(state, "frenzy") ? 3 : 1;
