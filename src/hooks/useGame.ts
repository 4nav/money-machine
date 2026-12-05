import { useCallback, useEffect, useState } from "react";
import { createInitialState } from "../game/constants";
import { buy, print } from "../game/economy";
import { catchUp, tick } from "../game/tick";
import type { BuildingId, GameState, PolicyId } from "../game/types";
import { enactPolicy } from "../game/policies";
import { buyUpgrade, type UpgradeId } from "../game/upgrades";
import { rollEvent } from "../game/events";

const SAVE_KEY = "10-bands-save";

function loadGame(): GameState {
  const now = Date.now();

  try {
    const saved = localStorage.getItem(SAVE_KEY);

    if (!saved) {
      return createInitialState(now);
    }

    const parsed = JSON.parse(saved) as GameState;

    if (
      parsed.version !== 1 ||
      !parsed.buildings ||
      !Array.isArray(parsed.upgrades)
    ) {
      return createInitialState(now);
    }

    return catchUp(parsed, now);
  } catch {
    return createInitialState(now);
  }
}

export function useGame() {
  const [state, setState] = useState<GameState>(loadGame);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now();
      setState((current) => rollEvent(tick(current, now), now));
    }, 250);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }, [state]);

  const printMoney = useCallback(() => {
    setState((current) => print(current));
  }, []);

  const buyBuilding = useCallback((id: BuildingId) => {
    setState((current) => buy(current, id));
  }, []);

  const purchaseUpgrade = useCallback((id: UpgradeId) => {
    setState((current) => buyUpgrade(current, id));
  }, []);

  const runPolicy = useCallback((id: PolicyId) => {
    setState((current) => enactPolicy(current, id, Date.now()));
  }, []);
  return {
    state,
    printMoney,
    buyBuilding,
    purchaseUpgrade,
    runPolicy,
  };
}
