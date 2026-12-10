import { ScanOutcome } from "../../../src/domains/shipment/enums.ts";
import { STATUS_LABELS } from "../constants.ts";
import type { NewServerLogEntry, RejectedRequest, TimedScanResult } from "../types.ts";
import { eventLabel, shipmentLabel } from "./labels.ts";

export function scanLogEntry({ result, latencyMs }: TimedScanResult): NewServerLogEntry {
  const shipment = shipmentLabel(result.shipmentId);
  const scan = `${eventLabel(result.eventId)} · ${shipment} · ${STATUS_LABELS[result.status]}`;

  switch (result.outcome) {
    case ScanOutcome.APPLIED:
      return {
        tone: result.outcome,
        label: "Applied",
        title: scan,
        detail: `${shipment} moved forward to ${STATUS_LABELS[result.status]}.`,
        latencyMs,
      };
    case ScanOutcome.DUPLICATE:
      return {
        tone: result.outcome,
        label: "Duplicate",
        title: scan,
        detail: "Same event ID and status already stored. Absorbed, nothing changed.",
        latencyMs,
      };
    case ScanOutcome.NOT_FORWARD:
      return {
        tone: result.outcome,
        label: "Late",
        title: scan,
        detail: `${shipment} is already further. Kept in history, not applied.`,
        latencyMs,
      };
  }
}

export function rejectedLogEntry(rejected: RejectedRequest): NewServerLogEntry {
  return {
    tone: "rejected",
    label: `${rejected.httpStatus}`,
    title: "Malformed scan rejected at the edge",
    detail: rejected.issues.map((issue) => `${fieldName(issue.path)}: ${issue.message}`).join(" · "),
    latencyMs: rejected.latencyMs,
  };
}

function fieldName(path: string): string {
  return path.replace(/^\d+\.?/, "") || "body";
}
