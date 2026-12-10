import type {
  DriverScan,
  RejectedRequest,
  ScanResult,
  ShipmentView,
  TimedScanResult,
  ValidationIssueView,
} from "../types.ts";

export async function sendScan(scan: DriverScan): Promise<TimedScanResult> {
  const startedAt = performance.now();
  const response = await postScans([scan]);
  const latencyMs = performance.now() - startedAt;
  if (!response.ok) throw new Error(`Sending ${scan.eventId} failed (${response.status})`);

  const { results } = (await response.json()) as { results: ScanResult[] };
  return { result: results[0]!, latencyMs };
}

export async function sendMalformedScans(body: unknown): Promise<RejectedRequest> {
  const startedAt = performance.now();
  const response = await postScans(body);
  const latencyMs = performance.now() - startedAt;
  const { issues = [] } = (await response.json()) as { issues?: ValidationIssueView[] };

  return { httpStatus: response.status, issues, latencyMs };
}

export async function fetchShipments(): Promise<ShipmentView[]> {
  const response = await fetch("/api/shipments");
  if (!response.ok) throw new Error(`Loading shipments failed (${response.status})`);

  const { shipments } = (await response.json()) as { shipments: ShipmentView[] };
  return shipments;
}

export async function resetDemoData(): Promise<void> {
  const response = await fetch("/api/demo-data", { method: "DELETE" });
  if (!response.ok) throw new Error(`Reset failed (${response.status})`);
}

function postScans(body: unknown): Promise<Response> {
  return fetch("/api/scans", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}
