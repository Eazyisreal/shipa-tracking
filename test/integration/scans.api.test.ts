import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "../../src/app.ts";
import { buildContainer } from "../../src/container.ts";
import type { ShipmentStatus } from "../../src/domains/shipment/enums.ts";
import type { IScanEvent } from "../../src/domains/shipment/interface.ts";
import { latestStatusPerShipment } from "../../src/domains/shipment/utilities/index.ts";
import { briefExample, scan } from "../fixtures.ts";

const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ?? "postgres://tracking:tracking@localhost:5433/tracking_test";

const container = buildContainer(testDatabaseUrl);
let server: Server;
let baseUrl: string;

type HistoryEntry = { eventId: string; status: ShipmentStatus; scannedAt: string; applied: boolean };
type ShipmentResponse = { shipmentId: string; status: string; history: HistoryEntry[] };

before(async () => {
  await container.database.sync({ force: true });
  server = createApp(container, { allowDemoReset: true }).listen(0);
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;
});

beforeEach(async () => {
  await fetch(`${baseUrl}/api/demo-data`, { method: "DELETE" });
});

after(async () => {
  server.close();
  await container.database.close();
});

async function sendScans(body: unknown) {
  const response = await fetch(`${baseUrl}/api/scans`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

  return { status: response.status, body: await response.json() };
}

async function getShipments(): Promise<ShipmentResponse[]> {
  const response = await fetch(`${baseUrl}/api/shipments`);
  const { shipments } = await response.json();

  return shipments;
}

async function currentStatuses(): Promise<Record<string, string>> {
  const shipments = await getShipments();

  return Object.fromEntries(shipments.map((shipment) => [shipment.shipmentId, shipment.status]));
}

describe("POST /api/scans", () => {
  it("returns the brief's expected statuses and the outcome of each scan", async () => {
    const { status, body } = await sendScans(briefExample);

    assert.equal(status, 200);
    assert.deepEqual(
      body.results.map((result: { outcome: string }) => result.outcome),
      ["applied", "applied", "duplicate", "applied", "applied"],
    );
    assert.deepEqual(await currentStatuses(), { S1: "delivered", S2: "picked_up" });
  });

  it("stores a retried scan only once", async () => {
    const pickup = scan("e1", "S1", "picked_up", "09:00");

    await sendScans([pickup]);
    const { body } = await sendScans([pickup]);
    const [shipment] = await getShipments();

    assert.equal(body.results[0].outcome, "duplicate");
    assert.equal(shipment?.history.length, 1);
  });

  it("records a late, older scan in the history without moving the shipment back", async () => {
    await sendScans([scan("e4", "S1", "delivered", "15:00")]);
    const { body } = await sendScans([scan("e2", "S1", "in_transit", "11:00")]);
    const [shipment] = await getShipments();

    assert.equal(body.results[0].outcome, "not_forward");
    assert.equal(shipment?.status, "delivered");
    assert.deepEqual(
      shipment?.history.map(({ eventId, applied }) => ({ eventId, applied })),
      [
        { eventId: "e4", applied: true },
        { eventId: "e2", applied: false },
      ],
    );
  });

  it("reaches the same statuses when the brief's scans arrive in reverse", async () => {
    await sendScans([...briefExample].reverse());

    assert.deepEqual(await currentStatuses(), { S1: "delivered", S2: "picked_up" });
  });

  it("ends at the furthest status when scans for one shipment arrive at the same moment", async () => {
    const scansSentTogether = [
      scan("e4", "S1", "delivered", "15:00"),
      scan("e2", "S1", "in_transit", "11:00"),
      scan("e1", "S1", "picked_up", "09:00"),
    ];

    const responses = await Promise.all(scansSentTogether.map((oneScan) => sendScans([oneScan])));

    assert.ok(responses.every((response) => response.status === 200));
    assert.deepEqual(await currentStatuses(), { S1: "delivered" });
  });

  it("keeps stored statuses equal to replaying the history through the B1 function", async () => {
    await sendScans([...briefExample].reverse());

    const shipments = await getShipments();
    const history: IScanEvent[] = shipments.flatMap((shipment) =>
      shipment.history.map((entry) => ({
        eventId: entry.eventId,
        shipmentId: shipment.shipmentId,
        status: entry.status,
        scannedAt: new Date(entry.scannedAt),
      })),
    );
    const replayed = Object.fromEntries(latestStatusPerShipment(history));

    assert.deepEqual(await currentStatuses(), replayed);
  });

  it("rejects a malformed batch with 400 and stores none of it", async () => {
    const { status, body } = await sendScans([
      { eventId: "e1", shipmentId: "S1", status: "picked_up", scannedAt: "2026-12-09T09:00:00Z" },
      { eventId: "e9", shipmentId: "S1", status: "lost", scannedAt: "not a time" },
    ]);

    assert.equal(status, 400);
    assert.deepEqual(
      body.issues.map((issue: { path: string }) => issue.path),
      ["1.status", "1.scannedAt"],
    );
    assert.deepEqual(await getShipments(), []);
  });
});
