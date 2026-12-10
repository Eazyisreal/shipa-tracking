import type { ShipmentStatus } from "../enums.ts";
import type { IScanEvent } from "../interface.ts";
import { canMove } from "./status-transitions.ts";

/**
 * A status only moves forward, so a shipment's latest status is the furthest
 * one any of its scans reached. The answer is the same in every arrival order,
 * and a duplicate can never move a shipment twice.
 *
 * One pass, one status kept per shipment: O(n) time, O(s) memory for s shipments.
 */
export function latestStatusPerShipment(scans: Iterable<IScanEvent>): Map<string, ShipmentStatus> {
  const latestStatuses = new Map<string, ShipmentStatus>();

  for (const scan of scans) {
    const currentStatus = latestStatuses.get(scan.shipmentId);

    if (currentStatus === undefined || canMove(currentStatus, scan.status)) {
      latestStatuses.set(scan.shipmentId, scan.status);
    }
  }

  return latestStatuses;
}
