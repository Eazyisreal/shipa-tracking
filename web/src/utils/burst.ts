import { SHIPMENT_JOURNEY } from "../../../src/domains/shipment/constants.ts";
import type { DriverScan } from "../types.ts";
import { eventId } from "./labels.ts";

export function buildBurst(forShipment: string, firstEventNumber: number, copiesPerScan: number): DriverScan[] {
  const now = Date.now();
  const scans = SHIPMENT_JOURNEY.map((status, stage) => ({
    eventId: eventId(firstEventNumber + stage),
    shipmentId: forShipment,
    status,
    scannedAt: new Date(now + stage * 60_000).toISOString(),
  }));

  return shuffled(scans.flatMap((scan) => Array.from({ length: copiesPerScan }, () => scan)));
}

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index--) {
    const swapWith = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapWith]] = [copy[swapWith]!, copy[index]!];
  }

  return copy;
}
