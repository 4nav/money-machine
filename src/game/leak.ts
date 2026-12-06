import { productionRate } from "./economy";
import { hasEffect } from "./effects";
import { formatMoney } from "../format";
import { addLog } from "./log";
import type { GameState } from "./types";

const FRENZY_MS = 20_000;

export function claimLeak(
  state: GameState,
  now: number,
  roll = Math.random(),
): GameState {
  if (roll < 0.3 && !hasEffect(state, "frenzy")) {
    return addLog(
      {
        ...state,
        effects: [...state.effects, { id: "frenzy", end: now + FRENZY_MS }],
      },
      now,
      "CLASSIFIED MEMO LEAKED. PRINTING FRENZY AUTHORIZED FOR 20 SECONDS",
      "info",
    );
  }
  const grant = Math.max(25, productionRate(state) * 60);
  return addLog(
    { ...state, cash: state.cash + grant },
    now,
    `CLASSIFIED MEMO LEAKED. SOMEONE WILL BE BLAMED. +${formatMoney(grant)}`,
    "info",
  );
}
