export const ShipmentStatus = {
  PICKED_UP: "picked_up",
  IN_TRANSIT: "in_transit",
  DELIVERED: "delivered",
} as const;

export type ShipmentStatus = (typeof ShipmentStatus)[keyof typeof ShipmentStatus];

export const ScanOutcome = {
  APPLIED: "applied",
  DUPLICATE: "duplicate",
  NOT_FORWARD: "not_forward",
} as const;

export type ScanOutcome = (typeof ScanOutcome)[keyof typeof ScanOutcome];
