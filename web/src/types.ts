import type { ScanOutcome, ShipmentStatus } from "../../src/domains/shipment/enums.ts";

export type DriverScan = {
  eventId: string;
  shipmentId: string;
  status: ShipmentStatus;
  scannedAt: string;
};

export type ScanResult = {
  eventId: string;
  shipmentId: string;
  status: ShipmentStatus;
  outcome: ScanOutcome;
};

export type TimedScanResult = {
  result: ScanResult;
  latencyMs: number;
};

export type HistoryEntry = {
  eventId: string;
  status: ShipmentStatus;
  scannedAt: string;
  receivedAt: string;
  applied: boolean;
};

export type ShipmentView = {
  shipmentId: string;
  status: ShipmentStatus;
  lastScanAt: string;
  history: HistoryEntry[];
};

export type ValidationIssueView = {
  path: string;
  message: string;
};

export type RejectedRequest = {
  httpStatus: number;
  issues: ValidationIssueView[];
  latencyMs: number;
};

export type NetworkConditions = {
  repliesGetLost: boolean;
  outOfOrderOnReconnect: boolean;
};

export type LogTone = ScanOutcome | "rejected" | "verified" | "mismatch" | "burst";

export type ServerLogEntry = {
  id: number;
  tone: LogTone;
  label: string;
  title: string;
  detail: string;
  latencyMs?: number;
};

export type NewServerLogEntry = Omit<ServerLogEntry, "id">;

export type StressTest = "burst" | "malformed" | "consistency";

export type StressResults = Partial<Record<StressTest, NewServerLogEntry>>;

export type DemoStats = {
  requests: number;
  applied: number;
  duplicates: number;
  lateKept: number;
  rejected: number;
  averageLatencyMs: number | null;
};
