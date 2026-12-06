import { BUILDINGS } from "../game/constants";
import type { ActiveEffect, BuildingId } from "../game/types";

function describe(id: string): { label: string; tone: "up" | "down" | "warn" } {
  if (id.startsWith("malfunction:")) {
    const b = BUILDINGS[id.slice("malfunction:".length) as BuildingId];

    return {
      label: `${b ? b.name.toUpperCase() : "LINE"} OFFLINE`,
      tone: "down",
    };
  }
  switch (id) {
    case "hyperinflation":
      return { label: "HYPERINFLATION: PRODUCTION x0.5", tone: "down" };
    case "boom":
      return { label: "BOOM x1.25", tone: "up" };
    case "frenzy":
      return { label: "FRENZY: PRINT x3", tone: "up" };
    case "confidence":
      return { label: "CONFIDENCE CRISIS", tone: "down" };
    case "rateHike":
      return { label: "RATE HIKE", tone: "warn" };
    default:
      return { label: id.toUpperCase(), tone: "warn" };
  }
}

export function ActiveEffect({
  effects,
  now,
}: {
  effects: ActiveEffect[];
  now: number;
}) {
  if (!effects.length) return null;
  return (
    <div className="effects">
      {effects.map((e) => {
        const d = describe(e.id);
        const secs = Math.max(0, Math.ceil((e.end - now) / 1000));
        return (
          <span key={e.id} className={`tag ${d.tone}`}>
            {d.label}
            {e.end - now < 1e10 ? `${secs}s` : ""}
          </span>
        );
      })}
    </div>
  );
}
