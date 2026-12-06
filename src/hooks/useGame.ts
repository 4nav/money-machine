import { useCallback, useEffect, useState } from "react";
import { OFFLINE_CAP_MS, createInitialState } from "../game/constants";
import { buy, print } from "../game/economy";
import { catchUp, tick } from "../game/tick";
import type { BuildingId, GameState, PolicyId } from "../game/types";
import { enactPolicy } from "../game/policies";
import { buyUpgrade, type UpgradeId } from "../game/upgrades";
import { rollEvent } from "../game/events";
import { formatMoney } from "../format";
import { addLog } from "../game/log";
import { redenominate } from "../game/redenominate";
import { claimLeak } from "../game/leak";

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
    parsed.redenomBonus = parsed.redenomBonus ?? 0;

    parsed.buildings = {
      ...createInitialState(now).buildings,
      ...parsed.buildings,
    };

    const away = Math.max(0, Math.min(now - parsed.lastTick, OFFLINE_CAP_MS));
    const next = catchUp(parsed, now);
    if (away < 60_000) return next;

    return addLog(
      next,
      now,
      `WELCOME BACK. ${Math.round(away / 60_000)} MIN OFFLINE. ${formatMoney(next.moneySupply - parsed.moneySupply)} PRINTED IN YOUR ABSENCE`,
    );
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

  const resetGame = useCallback(() => {
    setState(createInitialState(Date.now()));
  }, []);

  const doRedenominate = useCallback(() => {
    setState((current) => redenominate(current, Date.now()));
  }, []);

  const collectLeak = useCallback(() => {
    setState((current) => claimLeak(current, Date.now()));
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
    resetGame,
    doRedenominate,
    collectLeak,
  };
}
