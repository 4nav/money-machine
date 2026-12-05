import "./App.css";
import {
  BUILDINGS,
  BUILDING_IDS,
  POLICY_UNLOCK_SUPPLY,
} from "./game/constants";
import { buildingCost, productionRate, clickValue } from "./game/economy";
import { priceLevel, purchasingPower, realValue } from "./game/inflation";
import { useGame } from "./hooks/useGame";
import { useSeries } from "./hooks/useSeries";
import {
  formatIndex,
  formatMoney,
  formatPercent,
  formatDuration,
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
  const { state, printMoney, buyBuilding, runPolicy } = useGame();

  const income = productionRate(state);
  const level = priceLevel(state.inflation);
  const power = purchasingPower(state.inflation);
  const real = realValue(state.cash, state.inflation);

  const levelSeries = useSeries(level);
  const trend = whatTrend(levelSeries);
  const crisis = level >= CRISIS_LEVEL;
  const units = BUILDING_IDS.reduce((n, id) => n + state.buildings[id], 0);
  const clock = new Date(state.lastTick).toLocaleTimeString("en-GB");

  const powerTone = power < 0.25 ? "down" : power < 0.5 ? "warn" : undefined;
  const trendTone = trend === "up" ? "down" : trend === "down" ? "up" : "dim";

  return (
    <div className="term">
      <header className="bar">
        <span className="bar-name">MINT.EXE</span>
        <span className="bar-fill" />
        <span className={crisis ? "badge crisis" : "badge"}>
          {crisis ? "CRISIS" : "ONLINE"}
        </span>
        <span className="bar-clock">{clock}</span>
      </header>

      <div className="grid">
        <section className="panel monitor">
          <h2>ECONOMY</h2>
          <div className="headline">
            <div className="headline-label">CASH</div>
            <div className="headline-value">{formatMoney(state.cash)}</div>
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
          <h2>PRESS</h2>
          <button className="print" onClick={printMoney}>
            <span>PRINT MONEY</span>
            <span>+{formatMoney(clickValue(state))}</span>
          </button>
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
                      <div className="sub">{p.effect}</div>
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
                {BUILDING_IDS.map((id) => {
                  const b = BUILDINGS[id];
                  const cost = buildingCost(state, id);
                  const can = state.cash >= cost;
                  return (
                    <tr key={id} className={can ? "can" : undefined}>
                      <td>{b.name}</td>
                      <td className="num">{state.buildings[id]}</td>
                      <td className="num">
                        {b.baseProduction.toLocaleString("en-US")}
                      </td>
                      <td className="num">{formatMoney(cost)}</td>
                      <td className="num pay">
                        {formatDuration(cost / b.baseProduction)}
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

        <section className="panel bulletin-panel">
          <h2>
            BULLETIN <small>{state.eventLog.length} ITEMS</small>
          </h2>
          <div className="bulletin-body">
            <Bulletin entries={state.eventLog} />
          </div>
        </section>
      </div>
    </div>
  );
}
