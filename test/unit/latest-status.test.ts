import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { ShipmentStatus } from "../../src/domains/shipment/enums.ts";
import type { IScanEvent } from "../../src/domains/shipment/interface.ts";
import { latestStatusPerShipment } from "../../src/domains/shipment/utilities/index.ts";
import { briefExample, everyOrderOf, scan } from "../fixtures.ts";

function statusesOf(scans: Iterable<IScanEvent>): Record<string, ShipmentStatus> {
  return Object.fromEntries(latestStatusPerShipment(scans));
}

describe("latestStatusPerShipment", () => {
  it("returns the expected output from the brief", () => {
    assert.deepEqual(statusesOf(briefExample), { S1: "delivered", S2: "picked_up" });
  });

  it("returns nothing for an empty list", () => {
    assert.deepEqual(statusesOf([]), {});
  });

  it("is not moved by a duplicate scan", () => {
    const inTransit = scan("e2", "S1", "in_transit", "11:00");

    assert.deepEqual(statusesOf([inTransit, inTransit, inTransit]), { S1: "in_transit" });
  });

  it("keeps the furthest status when an older scan arrives late", () => {
    const delivered = scan("e4", "S1", "delivered", "15:00");
    const lateInTransit = scan("e2", "S1", "in_transit", "11:00");

    assert.deepEqual(statusesOf([delivered, lateInTransit]), { S1: "delivered" });
  });

  it("gives the same answer for every arrival order of the brief's scans", () => {
    for (const arrivalOrder of everyOrderOf(briefExample)) {
      assert.deepEqual(statusesOf(arrivalOrder), { S1: "delivered", S2: "picked_up" });
    }
  });

  it("reads the scans once, so it works on a stream", () => {
    function* streamOfScans(): Generator<IScanEvent> {
      yield* briefExample;
    }

    assert.deepEqual(statusesOf(streamOfScans()), { S1: "delivered", S2: "picked_up" });
  });
});
