const UNITS: [number, string][] = [
  [1e12, "T"],
  [1e9, "B"],
  [1e6, "M"],
  [1e3, "K"],
];

export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return "--";
  const abs = Math.abs(value);
  if (abs < 10_000) {
    const digits = abs < 100 ? 2 : 0;
    return value.toLocaleString("en-US", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  }

  for (let i = 0; i < UNITS.length; ++i) {
    const [size, suf] = UNITS[i];
    if (abs < size) continue;
    let scaled = Number((abs / size).toPrecision(3));

    if (scaled >= 1000 && i > 0) {
      scaled = Number((abs / UNITS[i - 1][0]).toPrecision(3));
      return `${value < 0 ? "-" : ""}${scaled}${UNITS[i - 1][1]}`;
    }
    return `${value < 0 ? "-" : ""}${scaled}${suf}`;
  }
  return value.toFixed(0);
}

export const formatMoney = (value: number) => `$${formatCompact(value)}`;
export const formatIndex = (value: number) => `x${value.toFixed(2)}`;
export const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`;
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return "--";
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  return `${(seconds / 3600).toFixed(1)}h`;
}
