import type {
  IScanEvent,
  IScanResult,
  IShipment,
  IShipmentHistoryEntry,
  IStoredScanEvent,
} from "../interface.ts";
import type { ScanOutcome } from "../enums.ts";

export function toShipment(scan: IScanEvent): IShipment {
  return { shipmentId: scan.shipmentId, status: scan.status, lastScanAt: scan.scannedAt };
}

export function toScanResult(scan: IScanEvent, outcome: ScanOutcome): IScanResult {
  return { eventId: scan.eventId, shipmentId: scan.shipmentId, status: scan.status, outcome };
}

export function toHistoryEntry(scanEvent: IStoredScanEvent): IShipmentHistoryEntry {
  return {
    eventId: scanEvent.eventId,
    status: scanEvent.status,
    scannedAt: scanEvent.scannedAt,
    receivedAt: scanEvent.receivedAt,
    applied: scanEvent.applied,
  };
}
