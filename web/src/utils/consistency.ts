import type { ShipmentStatus } from "../../../src/domains/shipment/enums.ts";
import type { IScanEvent } from "../../../src/domains/shipment/interface.ts";
import { latestStatusPerShipment } from "../../../src/domains/shipment/utilities/latest-status.ts";
import type { ShipmentView } from "../types.ts";
import { shipmentLabel } from "./labels.ts";

export type ConsistencyReport = {
  shipmentsChecked: number;
  scansReplayed: number;
  mismatches: string[];
};

export function checkConsistency(shipments: readonly ShipmentView[]): ConsistencyReport {
  const history = shipments.flatMap(toScanEvents);
  const replayed = latestStatusPerShipment(history);
  const mismatches = shipments
    .filter((shipment) => replayed.get(shipment.shipmentId) !== shipment.status)
    .map((shipment) => describeMismatch(shipment, replayed.get(shipment.shipmentId)));

  return { shipmentsChecked: shipments.length, scansReplayed: history.length, mismatches };
}

function toScanEvents(shipment: ShipmentView): IScanEvent[] {
  return shipment.history.map((entry) => ({
    eventId: entry.eventId,
    shipmentId: shipment.shipmentId,
    status: entry.status,
    scannedAt: new Date(entry.scannedAt),
  }));
}

function describeMismatch(shipment: ShipmentView, replayedStatus: ShipmentStatus | undefined): string {
  return `${shipmentLabel(shipment.shipmentId)}: stored ${shipment.status}, replay gives ${replayedStatus ?? "nothing"}`;
}
