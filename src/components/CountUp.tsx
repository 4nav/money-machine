import { useEffect, useRef, useState } from "react";

export function CountUp({
  value,
  format,
}: {
  value: number;
  format: (n: number) => string;
}) {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [shown, setShown] = useState(value);
  const current = useRef(value);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const step = () => {
      const diff = value - current.current;
      current.current =
        Math.abs(diff) < Math.max(0.5, Math.abs(value) * 0.001)
          ? value
          : current.current + diff * 0.25;
      setShown(current.current);
      if (current.current !== value) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);

  return <>{format(reduced ? value : shown)}</>;
}
