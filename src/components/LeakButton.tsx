import type { Leak } from "../hooks/useLeak";

export function LeakButton({
  leak,
  onClaim,
}: {
  leak: Leak | null;
  onClaim: () => void;
}) {
  if (!leak) return null;
  return (
    <button
      className="leak"
      style={{ left: `${leak.x}%`, top: `${leak.y}%` }}
      onClick={onClaim}
    >
      {" "}
      ▮ CLASSIFIED MEMO: CLICK
    </button>
  );
}
