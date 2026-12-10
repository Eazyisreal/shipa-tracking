import type { DemoStats } from "../types.ts";
import { milliseconds } from "../utils/time.ts";

export function StatsStrip({ stats }: { stats: DemoStats }) {
  const items = [
    { label: "Requests", value: String(stats.requests) },
    { label: "Applied", value: String(stats.applied) },
    { label: "Duplicates absorbed", value: String(stats.duplicates) },
    { label: "Late scans kept", value: String(stats.lateKept) },
    { label: "Rejected (400)", value: String(stats.rejected) },
    { label: "Avg. latency", value: stats.averageLatencyMs === null ? "–" : milliseconds(stats.averageLatencyMs) },
  ];

  return (
    <dl className="stats">
      {items.map((item) => (
        <div key={item.label} className="stat">
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
