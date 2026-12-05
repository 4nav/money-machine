interface Props {
  data: number[];
  width?: number;
  height?: number;
}

export function Sparkline({ data, width = 400, height = 110 }: Props) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = Math.max(max - min, 0.05);
  const pad = 6;
  const points = data
    .map((v, i) => {
      const x = data.length === 1 ? 0 : (i / (data.length - 1)) * width;
      const y = height - pad - ((v - min) / span) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      className="spark"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="Price level over the last two minutes"
    >
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" x2={width} y1={height * f} y2={height * f} />
      ))}
      <polyline points={points} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
