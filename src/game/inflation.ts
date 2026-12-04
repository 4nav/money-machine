import { INFLATION_DECAY, INFLATION_K, INFLATION_M0 } from "./constants";

export function stepInflation(
  inflation: number,
  printed: number,
  supply: number,
  dt: number,
  mult = 1,
): number {
  const g = printed / Math.max(supply, INFLATION_M0);
  const dInflation =
    (INFLATION_K * g - INFLATION_DECAY * inflation * dt) * mult;
  return Math.max(0, inflation + dInflation);
}

export const priceLevel = (inflation: number) => 1 + inflation;
export const purchasingPower = (inflation: number) => 1 / (inflation + 1);
export const realValue = (cash: number, inflation: number) =>
  cash * purchasingPower(inflation);
