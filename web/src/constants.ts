import { ShipmentStatus } from "../../src/domains/shipment/enums.ts";
import type { DriverScan, NetworkConditions } from "./types.ts";
import { onBriefDayAt } from "./utils/time.ts";

export const PHONE_SHIPMENTS = ["shipment-1", "shipment-2"] as const;

export const FIRST_BURST_SHIPMENT_NUMBER = PHONE_SHIPMENTS.length + 1;

export const BRIEF_SCANS: readonly DriverScan[] = [
  { eventId: "event-1", shipmentId: "shipment-1", status: ShipmentStatus.PICKED_UP, scannedAt: onBriefDayAt(9) },
  { eventId: "event-2", shipmentId: "shipment-1", status: ShipmentStatus.IN_TRANSIT, scannedAt: onBriefDayAt(11) },
  { eventId: "event-2", shipmentId: "shipment-1", status: ShipmentStatus.IN_TRANSIT, scannedAt: onBriefDayAt(11) },
  { eventId: "event-3", shipmentId: "shipment-2", status: ShipmentStatus.PICKED_UP, scannedAt: onBriefDayAt(10) },
  { eventId: "event-4", shipmentId: "shipment-1", status: ShipmentStatus.DELIVERED, scannedAt: onBriefDayAt(15) },
];

export const FIRST_EVENT_NUMBER_AFTER_BRIEF = new Set(BRIEF_SCANS.map((scan) => scan.eventId)).size + 1;

export const DEFAULT_NETWORK_CONDITIONS: NetworkConditions = {
  repliesGetLost: true,
  outOfOrderOnReconnect: true,
};

export const BURST_COPIES_PER_SCAN = 4;

export const MAX_LOG_ENTRIES = 80;

export const MALFORMED_SCAN = {
  eventId: "",
  shipmentId: "shipment-1",
  status: "lost_in_space",
  scannedAt: "yesterday-ish",
};

export const STATUS_LABELS: Record<ShipmentStatus, string> = {
  [ShipmentStatus.PICKED_UP]: "Picked up",
  [ShipmentStatus.IN_TRANSIT]: "In transit",
  [ShipmentStatus.DELIVERED]: "Delivered",
};
