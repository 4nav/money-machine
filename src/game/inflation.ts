import {
  INFLATION_DECAY,
  INFLATION_K,
  INFLATION_M0,
  INFLATION_M_CAP,
} from "./constants";

export function stepInflation(
  inflation: number,
  printed: number,
  supply: number,
  dt: number,
  mult = 1,
): number {
  const ref = Math.min(Math.max(supply, INFLATION_M0), INFLATION_M_CAP);
  const g = printed / ref;
  const dInflation = INFLATION_K * g * mult - INFLATION_DECAY * inflation * dt;
  return Math.max(0, inflation + dInflation);
}

export const priceLevel = (inflation: number) => 1 + inflation;
export const purchasingPower = (inflation: number) => 1 / (inflation + 1);
export const realValue = (cash: number, inflation: number) =>
  cash * purchasingPower(inflation);
