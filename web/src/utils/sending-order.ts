import type { DriverScan, NetworkConditions } from "../types.ts";

export function sendingOrder(queuedScans: readonly DriverScan[], conditions: NetworkConditions): DriverScan[] {
  const ordered = conditions.outOfOrderOnReconnect ? [...queuedScans].reverse() : [...queuedScans];

  return conditions.repliesGetLost ? ordered.flatMap((scan) => [scan, scan]) : ordered;
}
