import type { LogEntry } from "../game/types";

export function Bulletin({ entries }: { entries: LogEntry[] }) {
  return (
    <ol className="bulletin">
      {entries.length === 0 && (
        <li>
          <time>--:--:--</time>
          <span>NO BULLETINS</span>
        </li>
      )}
      {entries.map((e) => (
        <li key={`${e.t} - ${e.text}`} className={e.level}>
          <time>{new Date(e.t).toLocaleTimeString("en-GB")}</time>
          <span>{e.text}</span>
        </li>
      ))}
    </ol>
  );
}
