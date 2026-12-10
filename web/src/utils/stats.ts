import { ScanOutcome } from "../../../src/domains/shipment/enums.ts";
import type { DemoStats, LogTone, ServerLogEntry } from "../types.ts";

const REQUEST_TONES: readonly LogTone[] = [
  ScanOutcome.APPLIED,
  ScanOutcome.DUPLICATE,
  ScanOutcome.NOT_FORWARD,
  "rejected",
];

export function summarise(entries: readonly ServerLogEntry[]): DemoStats {
  const requests = entries.filter((entry) => REQUEST_TONES.includes(entry.tone));
  const latencies = requests.flatMap((entry) => (entry.latencyMs === undefined ? [] : [entry.latencyMs]));

  return {
    requests: requests.length,
    applied: countTone(entries, ScanOutcome.APPLIED),
    duplicates: countTone(entries, ScanOutcome.DUPLICATE),
    lateKept: countTone(entries, ScanOutcome.NOT_FORWARD),
    rejected: countTone(entries, "rejected"),
    averageLatencyMs: latencies.length === 0 ? null : average(latencies),
  };
}

function countTone(entries: readonly ServerLogEntry[], tone: LogTone): number {
  return entries.filter((entry) => entry.tone === tone).length;
}

function average(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
