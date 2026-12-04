import "./App.css";
import { BUILDINGS, BUILDING_IDS } from "./game/constants";
import { buildingCost, productionRate } from "./game/economy";
import { purchasingPower } from "./game/inflation";
import { useGame } from "./hooks/useGame";
import type { BuildingId } from "./game/types";

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatMoney(value: number): string {
  return `${formatNumber(value)}`;
}

export default function App() {
  const { state, printMoney, buyBuilding } = useGame();

  const prod = productionRate(state);

  function renderBuilding(id: BuildingId) {
    const building = BUILDINGS[id];
    const owned = state.buildings[id];
    const cost = buildingCost(state, id);
    const affordable = state.cash >= cost;

    return (
      <div className="building" key={id}>
        <div className="building-info">
          <div className="building-name">{building.name}</div>
          <div className="building-details">
            OWNED: {owned}· +{building.baseProduction}/SEC
          </div>
          <div className="building-cost">COST: {formatMoney(cost)}</div>
        </div>

        <button
          className="buy-button"
          disabled={!affordable}
          onClick={() => buyBuilding(id)}
        >
          BUY
        </button>
      </div>
    );
  }

  return (
    <main className="terminal">
      <header className="topbar">
        <div className="brand">MINT.EXE</div>
        <span className="status-dot"></span>
        SYSTEM ONLINE
      </header>

      <section className="dashboard">
        <div className="section-label">NATIONAL TREASURY</div>
        <div className="cash-display"> {formatMoney(state.cash)}</div>
        <div className="production-display">+{formatNumber(prod)}</div>
      </section>

      <section className="stats-grid">
        <div className="stat">
          <div className="stat-label"> MONEY SUPPLY </div>
          <div className="stat-value">{formatMoney(state.moneySupply)}</div>
        </div>

        <div className="stat">
          <div className="stat-label"> INFLATION</div>
          <div className="stat-value-warning">
            {(state.inflation * 100).toFixed(2)}%
          </div>
        </div>

        <div className="stat">
          <div className="stat-label">PURCHASING POWER</div>
          <div className="stat-value">
            {purchasingPower(state.inflation * 100).toFixed(2)}%
          </div>
        </div>
      </section>

      <section className="printer-panel">
        <div className="section-label">MANUAL MONEY PRODUCTION</div>

        <button className="print-button" onClick={printMoney}>
          <span className="print-symbol">+</span>
          PRINT MONEY
          <span className="print-value">+$1</span>
        </button>

        <div className="printer-hint">
          Every printed unit increases the money supply.
        </div>
      </section>

      <section className="buildings-panel">
        <div className="panel-heading">
          <div className="section-label">PRODUCTION INFRASTRUCTURE</div>

          <div className="panel-count">
            {BUILDING_IDS.reduce((sum, id) => sum + state.buildings[id], 0)}{" "}
            UNITS
          </div>
        </div>

        <div className="building-list">{BUILDING_IDS.map(renderBuilding)}</div>
      </section>

      <footer className="footer">
        MINT.EXE
        <span>ALL SYSTEMS NOMINAL</span>
      </footer>
    </main>
  );
}
