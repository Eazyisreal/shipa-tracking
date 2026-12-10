import { useEffect, useRef } from "react";
import type { ServerLogEntry } from "../types.ts";
import { milliseconds } from "../utils/time.ts";

export function ServerLog({ entries }: { entries: readonly ServerLogEntry[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const newestId = entries[0]?.id;

  useEffect(() => {
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [newestId]);

  if (entries.length === 0) {
    return <p className="log-empty">Waiting for the first scan…</p>;
  }

  return (
    <ol ref={listRef} className="server-log" aria-live="polite">
      {entries.map((entry) => (
        <li key={entry.id} className={`log-entry tone-${entry.tone}`}>
          <span className="log-label">{entry.label}</span>
          <div className="log-body">
            <span className="log-title">{entry.title}</span>
            <span className="log-detail">{entry.detail}</span>
          </div>
          <span className="log-latency">{entry.latencyMs === undefined ? "" : milliseconds(entry.latencyMs)}</span>
        </li>
      ))}
    </ol>
  );
}
