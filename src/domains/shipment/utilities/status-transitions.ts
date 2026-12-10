import { FORWARD_MOVES, SHIPMENT_JOURNEY } from "../constants.ts";
import type { ShipmentStatus } from "../enums.ts";

export function canMove(from: ShipmentStatus, to: ShipmentStatus): boolean {
  return FORWARD_MOVES[from].includes(to);
}

export function statusesThatCanMoveTo(status: ShipmentStatus): ShipmentStatus[] {
  return SHIPMENT_JOURNEY.filter((from) => canMove(from, status));
}
