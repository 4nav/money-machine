import "./App.css";
import "./styles/features.css";
import {
  BUILDINGS,
  BUILDING_IDS,
  BUILDING_UNLOCK_SUPPLY,
  POLICY_UNLOCK_SUPPLY,
  REDENOM_MIN_SUPPLY,
} from "./game/constants";
import {
  buildingCost,
  productionRate,
  clickValue,
  buildingUnlocked,
} from "./game/economy";
import { priceLevel, purchasingPower, realValue } from "./game/inflation";
import { useGame } from "./hooks/useGame";
import { useSeries } from "./hooks/useSeries";
import {
  formatIndex,
  formatMoney,
  formatPercent,
  formatDuration,
  formatCompact,
} from "./format";
import { Sparkline } from "./components/sparkline";
import { Bulletin } from "./components/Bulletin";
import {
  POLICIES,
  canEnact,
  policiesOpen,
  policyCost,
  policyWait,
} from "./game/policies";

import {
  UPGRADES,
  hasUpgrade,
  upgradeAvailable,
  upgradeCost,
  upgradeMult,
} from "./game/upgrades";
import { ResetButton } from "./components/ResetButton";
import { ActiveEffect } from "./components/ActiveEffects";
import { hasEffect } from "./game/effects";
import { RedenominateButton } from "./components/RedenominateButton";
import { canRedenominate, isEmergency, redenomGain } from "./game/redenominate";
import { useEffect, useRef, useState } from "react";
import { NextGoal } from "./components/NextGoal";
import { CountUp } from "./components/CountUp";
import { LeakButton } from "./components/LeakButton";
import { AchievementToast } from "./components/AchievementToast";
import { ACHIEVEMENTS, achievementCount } from "./game/achievements";
import { useLeak } from "./hooks/useLeak";
import { useHotkeys } from "./hooks/hotkeys";

const CRISIS_LEVEL = 3;

type Trend = "up" | "down" | "flat";
const TREND_GLYPH: Record<Trend, string> = { up: "▲", down: "▼", flat: "■" };

function whatTrend(series: number[]): Trend {
  const n = series.length;
  const last = series[n - 1];
  const ref = series[Math.max(0, n - 4)];

  if (last - ref > 1e-4) return "up";
  if (ref - last > 1e-4) return "down";
  return "flat";
}

function Row(props: {
  label: string;
  value: string;
  tone?: "up" | "down" | "warn" | "dim";
}) {
  return (
    <tr>
      <th scope="row">{props.label}</th>
      <td className={props.tone}>{props.value}</td>
    </tr>
  );
}

export default function App() {
  const {
    state,
    printMoney,
    buyBuilding,
    purchaseUpgrade,
    runPolicy,
    resetGame,
    doRedenominate,
    collectLeak,
  } = useGame();

  const { leak, dismiss } = useLeak(state.moneySupply >= 500);
  const claim = () => {
    collectLeak();
    dismiss();
  };

  const [floats, setFloats] = useState<
    { id: number; text: string; x: number }[]
  >([]);
  const floatId = useRef(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const handlePrint = () => {
    const id = floatId.current++;
    setFloats((f) => [
      ...f.slice(-5),
      {
        id,
        text: `+${formatMoney(clickValue(state))}`,
        x: 15 + Math.random() * 60,
      },
    ]);
    timers.current.push(
      window.setTimeout(
        () => setFloats((f) => f.filter((x) => x.id !== id)),
        800,
      ),
    );
    printMoney();
  };

  const income = productionRate(state);
  const level = priceLevel(state.inflation);
  const power = purchasingPower(state.inflation);
  const real = realValue(state.cash, state.inflation);

  const levelSeries = useSeries(level);
  const trend = whatTrend(levelSeries);
  const crisis = level >= CRISIS_LEVEL;
  const hyper = hasEffect(state, "hyperinflation");
  const units = BUILDING_IDS.reduce((n, id) => n + state.buildings[id], 0);
  const firstLocked = BUILDING_IDS.find((id) => !buildingUnlocked(state, id));
  const shownBuildings = BUILDING_IDS.filter(
    (id) => buildingUnlocked(state, id) || id === firstLocked,
  );
  const availableUpgrades = UPGRADES.filter((u) => upgradeAvailable(state, u));
  const keyed = BUILDING_IDS.filter((id) => buildingUnlocked(state, id));
  useHotkeys({ print: handlePrint, buy: buyBuilding, buildings: keyed });
  const nextUpgrade = UPGRADES.find(
    (u) => !hasUpgrade(state, u.id) && state.moneySupply < u.unlockSupply,
  );
  const clock = new Date(state.lastTick).toLocaleTimeString("en-GB");

  const powerTone = power < 0.25 ? "down" : power < 0.5 ? "warn" : undefined;
  const trendTone = trend === "up" ? "down" : trend === "down" ? "up" : "dim";

  return (
    <div className="term">
      <header className="bar">
        <span className="bar-name">MINT.EXE</span>
        <span className="bar-fill" />
        <span className={crisis ? "badge crisis" : "badge"}>
          {hyper ? "HYPERINFLATION" : crisis ? "CRISIS" : "ONLINE"}
        </span>
        <span className="bar-ach">
          ★ {achievementCount(state)}/{ACHIEVEMENTS.length}
        </span>
        . <span className="bar-clock">{clock}</span>
        <ResetButton onReset={resetGame}></ResetButton>
      </header>
      {state.unlocked.includes("win") && (
        <div className="banner">
          {" "}
          OBJECTIVE COMPLETE: YOUR CURRENCY IS NOW INTERNATIONALLY RECOGNIZED.
          REAL WEALTH {formatMoney(real)}. KEEP PRINTING.
        </div>
      )}
      <NextGoal state={state} />
      <div className="grid">
        <section className="panel monitor">
          <h2>ECONOMY</h2>
          <div className="headline">
            <div className="headline-label">CASH</div>
            <CountUp value={state.cash} format={formatMoney} />{" "}
            <div
              className={income > 0 ? "headline-sub up" : "headline-sub dim"}
            >
              +{formatMoney(income)}/s
            </div>
          </div>
          <table className="kv">
            <tbody>
              <Row
                label="Money supply"
                value={formatMoney(state.moneySupply)}
              />
              <Row label="Price level" value={formatIndex(level)} />
              <Row
                label="Purchasing power"
                value={formatPercent(power)}
                tone={powerTone}
              />
              <Row label="Real wealth" value={formatMoney(real)} />
              <Row
                label="Inflation trend"
                value={TREND_GLYPH[trend]}
                tone={trendTone}
              />
            </tbody>
          </table>
        </section>

        <section className="panel chart">
          <h2>
            PRICE LEVEL <small>2 MIN</small>
          </h2>
          <Sparkline data={levelSeries} />
          <div className="chart-axis">
            <span>{formatIndex(Math.min(...levelSeries))} LO</span>
            <span>{formatIndex(Math.max(...levelSeries))} HI</span>
          </div>
        </section>

        <section className="panel press">
          <h2>
            PRESS <small className="key-hint">SPACE TO PRINT</small>
          </h2>
          <button className="print" onClick={handlePrint}>
            <span>PRINT MONEY</span>
            <span>+{formatMoney(clickValue(state))}</span>
          </button>
          <div className="floats" aria-hidden="true">
            {floats.map((f) => (
              <span key={f.id} className="float" style={{ left: `${f.x}%` }}>
                {f.text}
              </span>
            ))}
          </div>
          <ActiveEffect
            effects={state.effects}
            now={state.lastTick}
          ></ActiveEffect>
        </section>

        <section className="panel policy">
          <h2>
            MONETARY POLICY{" "}
            <small>
              {policiesOpen(state)
                ? "OPEN"
                : `OPENS AT ${formatMoney(POLICY_UNLOCK_SUPPLY)} ISSUED`}
            </small>
          </h2>
          <table className="grid-table">
            <tbody>
              {POLICIES.map((p) => {
                const wait = policyWait(state, p.id, state.lastTick);
                const ok = canEnact(state, p.id, state.lastTick);
                return (
                  <tr key={p.id} className={ok ? "can" : undefined}>
                    <td>
                      {p.name}
                      <div className="sub">{p.effect(state)}</div>
                    </td>
                    <td className="num">
                      {formatMoney(policyCost(state, p.id))}
                    </td>
                    <td className="act">
                      <button disabled={!ok} onClick={() => runPolicy(p.id)}>
                        {wait > 0 ? `${Math.ceil(wait / 1000)}s` : "ENACT"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {(canRedenominate(state) || state.redenomBonus > 0) && (
            <div className="redenom">
              <div className="sub">
                PERMANENT BONUS: +{Math.round(state.redenomBonus * 100)}%
                PRODUCTION
              </div>

              {canRedenominate(state) ? (
                <RedenominateButton
                  label={
                    isEmergency(state)
                      ? `EMERGENCY REDENOMINATE (+${Math.round(redenomGain(state) * 100)}%)`
                      : `REDENOMINATE (+${Math.round(redenomGain(state) * 100)}%)`
                  }
                  onConfirm={doRedenominate}
                />
              ) : (
                <div className="sub">
                  REDENOMINATION OPENS AT {formatMoney(REDENOM_MIN_SUPPLY)}{" "}
                  ISSUED
                </div>
              )}
            </div>
          )}
        </section>

        <section className="panel infra">
          <h2>
            INFRASTRUCTURE{" "}
            <small>
              {units} {units === 1 ? "UNIT" : "UNITS"}
            </small>
          </h2>
          <div className="scroll">
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th className="num">Own</th>
                  <th className="num">Out/s</th>
                  <th className="num">Cost</th>
                  <th className="num pay">Payback</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shownBuildings.map((id) => {
                  const b = BUILDINGS[id];
                  if (!buildingUnlocked(state, id)) {
                    return (
                      <tr key={id}>
                        <td>???</td>
                        <td colSpan={5}>
                          OPENS AT {formatMoney(BUILDING_UNLOCK_SUPPLY[id])}{" "}
                          ISSUED
                        </td>
                      </tr>
                    );
                  }
                  const cost = buildingCost(state, id);
                  const can = state.cash >= cost;
                  const perUnit =
                    b.baseProduction *
                    upgradeMult(state, id) *
                    upgradeMult(state, "all");
                  return (
                    <tr key={id} className={can ? "can" : undefined}>
                      <td>
                        <span className="key">{keyed.indexOf(id) + 1}</span>
                        {b.name}
                      </td>
                      <td className="num">{state.buildings[id]}</td>
                      <td className="num">{formatCompact(perUnit)}</td>
                      <td className="num">{formatMoney(cost)}</td>
                      <td className="num pay">
                        {formatDuration(cost / perUnit)}
                      </td>
                      <td className="act">
                        <button disabled={!can} onClick={() => buyBuilding(id)}>
                          BUY
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel upgrades">
          <h2>
            UPGRADES{" "}
            <small>
              {state.upgrades.length}/{UPGRADES.length} OWNED
            </small>
          </h2>
          {availableUpgrades.length > 0 ? (
            <div className="scroll">
              <table className="grid-table">
                <tbody>
                  {availableUpgrades.map((u) => {
                    const cost = upgradeCost(state, u);
                    const can = state.cash >= cost;
                    return (
                      <tr key={u.id} className={can ? "can" : undefined}>
                        <td>
                          {u.name}
                          <div className="sub">{u.effect}</div>
                        </td>
                        <td className="num">{formatMoney(cost)}</td>
                        <td className="act">
                          <button
                            disabled={!can}
                            onClick={() => purchaseUpgrade(u.id)}
                          >
                            BUY
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty">
              {nextUpgrade
                ? `NEXT UPGRADE OPENS AT ${formatMoney(nextUpgrade.unlockSupply)} ISSUED`
                : "ALL UPGRADES PURCHASED. THE ECONOMY HAS NO FURTHER SUGGESTIONS"}
            </p>
          )}
        </section>

        <section className="panel bulletin-panel">
          <h2>
            BULLETIN <small>{state.eventLog.length} ITEMS</small>
          </h2>
          <div className="bulletin-body">
            <Bulletin entries={state.eventLog} />
          </div>
        </section>
      </div>
      <LeakButton leak={leak} onClaim={claim} />
      <AchievementToast state={state} />
    </div>
  );
}
