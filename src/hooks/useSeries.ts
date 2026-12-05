import { useEffect, useRef, useState } from "react";

export function useSeries(value: number, max = 120): number[] {
  const latest = useRef(value);
  const [series, setSeries] = useState<number[]>(() => [value]);

  useEffect(() => {
    latest.current = value;
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      setSeries((s) => [...s.slice(-(max - 1)), latest.current]);
    }, 1000);
    return () => window.clearInterval(id);
  }, [max]);

  return series;
}
