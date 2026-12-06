import { formatMoney } from "../format";
import {
  BUILDINGS,
  BUILDING_IDS,
  BUILDING_UNLOCK_SUPPLY,
  POLICY_UNLOCK_SUPPLY,
  REDENOM_MIN_SUPPLY,
} from "./constants";
import { buildingCost, buildingUnlocked } from "./economy";
import type { GameState } from "./types";
import {
  UPGRADES,
  hasUpgrade,
  upgradeAvailable,
  upgradeCost,
} from "./upgrades";

export interface Goal {
  label: string;
  progress: number;
  hint: string;
}

export function nextGoal(state: GameState): Goal | null {
  const goals: Goal[] = [];

  const cashGoal = (label: string, cost: number) => {
    if (state.cash < cost) {
      goals.push({
        label: `BUY ${label}`,
        progress: state.cash / cost,
        hint: formatMoney(cost),
      });
    }
  };
  const unlockGoal = (label: string, at: number) => {
    if (state.moneySupply < at) {
      goals.push({
        label: `UNLOCK ${label}`,
        progress: state.moneySupply / at,
        hint: `AT ${formatMoney(at)} ISSUED`,
      });
    }
  };

  for (const id of BUILDING_IDS) {
    const name = BUILDINGS[id].name.toUpperCase();
    if (buildingUnlocked(state, id)) cashGoal(name, buildingCost(state, id));
    else unlockGoal(name, BUILDING_UNLOCK_SUPPLY[id]);
  }

  for (const u of UPGRADES) {
    if (hasUpgrade(state, u.id)) continue;
    const name = u.name.toUpperCase();
    if (upgradeAvailable(state, u)) cashGoal(name, upgradeCost(state, u));
    else unlockGoal(name, u.unlockSupply);
  }
  unlockGoal("MONETARY POLICY", POLICY_UNLOCK_SUPPLY);
  unlockGoal("REDENOMINATION", REDENOM_MIN_SUPPLY);

  if (!goals.length) return null;
  return goals.reduce((best, g) => (g.progress > best.progress ? g : best));
}
