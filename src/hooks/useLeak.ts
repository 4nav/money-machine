import { useCallback, useEffect, useState } from "react";

export interface Leak {
  x: number;
  y: number;
}

export function useLeak(enabled: boolean) {
  const [leak, setLeak] = useState<Leak | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let show = 0;
    let hide = 0;

    const schedule = () => {
      show = window.setTimeout(
        () => {
          setLeak({ x: 8 + Math.random() * 70, y: 18 + Math.random() * 60 });
          hide = window.setTimeout(() => {
            setLeak(null);
            schedule();
          }, 8000);
        },
        45_000 + Math.random() * 45_000,
      );
    };

    schedule();
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [enabled]);

  const dismiss = useCallback(() => setLeak(null), []);
  return { leak, dismiss };
}
