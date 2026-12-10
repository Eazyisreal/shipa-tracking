import type { ShipmentStatus } from "../src/domains/shipment/enums.ts";
import type { IScanEvent } from "../src/domains/shipment/interface.ts";

export function scan(eventId: string, shipmentId: string, status: ShipmentStatus, time: string): IScanEvent {
  return { eventId, shipmentId, status, scannedAt: new Date(`2026-12-09T${time}:00Z`) };
}

export const briefExample: readonly IScanEvent[] = [
  scan("e1", "S1", "picked_up", "09:00"),
  scan("e2", "S1", "in_transit", "11:00"),
  scan("e2", "S1", "in_transit", "11:00"),
  scan("e3", "S2", "picked_up", "10:00"),
  scan("e4", "S1", "delivered", "15:00"),
];

export function* everyOrderOf<T>(items: readonly T[]): Generator<T[]> {
  if (items.length <= 1) {
    yield [...items];
    return;
  }

  for (const [position, first] of items.entries()) {
    const others = items.filter((_, index) => index !== position);

    for (const rest of everyOrderOf(others)) {
      yield [first, ...rest];
    }
  }
}
