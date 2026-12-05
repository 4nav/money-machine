import { useState, type PointerEvent } from "react";
import { formatIndex } from "../format";

interface Props {
  data: number[];
  width?: number;
  height?: number;
}

function ago(seconds: number): string {
  if (seconds === 0) return "NOW";
  if (seconds < 60) return `${seconds}s AGO`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s AGO`;
}

export function Sparkline({ data, width = 400, height = 110 }: Props) {
  const [hover, setHover] = useState<number | null>(null);

  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = Math.max(max - min, 0.05);
  const pad = 6;
  const xFrac = (i: number) => (data.length === 1 ? 0 : i / (data.length - 1));
  const yFrac = (i: number) =>
    (height - pad - ((i - min) / span) * (height - 2 * pad)) / height;
  const points = data
    .map(
      (v, i) =>
        `${(xFrac(i) * width).toFixed(1)},${(yFrac(v) * height).toFixed(1)}`,
    )
    .join(" ");

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setHover(Math.round(f * (data.length - 1)));
  };

  const i = hover === null ? null : Math.min(hover, data.length - 1);

  return (
    <div
      className="spark-wrap"
      onPointerMove={onMove}
      onPointerDown={onMove}
      onPointerLeave={() => setHover(null)}
      onPointerCancel={() => setHover(null)}
    >
      <svg
        className="spark"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label="Price level over the last 2 minutes"
      >
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={width} y1={height * f} y2={height * f} />
        ))}
        <polyline points={points} vectorEffect="non-scaling-stroke"></polyline>
      </svg>

      {i !== null && (
        <div>
          <div
            className="spark-cursor"
            style={{ left: `${xFrac(i) * 100}%` }}
          />
          <div
            className="spark-dot"
            style={{
              left: `${xFrac(i) * 100}%`,
              top: `${yFrac(data[i]) * 100}%`,
            }}
          />

          <div
            className={xFrac(i) > 0.7 ? "spark-tip left" : "spark-tip"}
            style={{ left: `${xFrac(i) * 100}%` }}
          >
            {formatIndex(data[i])}· {ago(data.length - 1 - i)}
          </div>
        </div>
      )}
    </div>
  );
}
