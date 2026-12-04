import { useCallback, useEffect, useState } from "react";
import { createInitialState } from "../game/constants";
import { buy, print } from "../game/economy";
import { catchUp, tick } from "../game/tick";
import type { BuildingId, GameState } from "../game/types";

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
      setState((current) => tick(current, Date.now()));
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

  return {
    state,
    printMoney,
    buyBuilding,
  };
}
