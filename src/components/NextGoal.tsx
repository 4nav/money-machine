import { nextGoal } from "../game/goals";
import type { GameState } from "../game/types";

const CELLS = 20;

export function NextGoal({ state }: { state: GameState }) {
  const g = nextGoal(state);
  if (!g) return null;
  const filled = Math.min(CELLS, Math.round(g.progress * CELLS));

  return (
    <div
      className="goal"
      role="progressbar"
      aria-label={`Next goal: ${g.label}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.floor(g.progress * 100)}
    >
      <span className="goal-label">NEXT: {g.label}</span>
      <span className="goal-bar" aria-hidden="true">
        {"█".repeat(filled)}
        {"░".repeat(CELLS - filled)}
      </span>
      <span className="goal-pct">{Math.floor(g.progress * 100)}%</span>
      <span className="goal-hint">{g.hint}</span>
    </div>
  );
}
