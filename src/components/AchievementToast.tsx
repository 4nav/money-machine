import type { GameState } from "../game/types";

const PREFIX = "ACHIEVEMENT UNLOCKED: ";
const SHOW_MS = 4000;

export function AchievementToast({ state }: { state: GameState }) {
  const entry = state.eventLog.find(
    (l) => l.text.startsWith(PREFIX) && state.lastTick - l.t < SHOW_MS,
  );

  if (!entry) return null;

  const name = entry.text.slice(PREFIX.length).split(". ")[0];
  return (
    <div className="toast" role="status">
      ★ ACHIEVEMENT: {name}
    </div>
  );
}
