import { useEffect, useState } from "react";

export function ResetButton({ onReset }: { onReset: () => void }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => setDone(false), 3000);
    return () => window.clearTimeout(id);
  }, [done]);

  return (
    <button
      className={done ? "reset done" : "reset"}
      onClick={() => {
        if (done) {
          setDone(false);
          onReset();
        } else {
          setDone(true);
        }
      }}
    >
      {done ? "CONFIRM RESET" : "RESET"}
    </button>
  );
}
