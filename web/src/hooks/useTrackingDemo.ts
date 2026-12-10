import { useEffect, useRef, useState } from "react";
import { ScanOutcome, type ShipmentStatus } from "../../../src/domains/shipment/enums.ts";
import {
  BRIEF_SCANS,
  BURST_COPIES_PER_SCAN,
  DEFAULT_NETWORK_CONDITIONS,
  FIRST_BURST_SHIPMENT_NUMBER,
  FIRST_EVENT_NUMBER_AFTER_BRIEF,
  MALFORMED_SCAN,
  MAX_LOG_ENTRIES,
  STATUS_LABELS,
} from "../constants.ts";
import { fetchShipments, resetDemoData, sendMalformedScans, sendScan } from "../services/tracking-api.ts";
import type {
  DriverScan,
  NetworkConditions,
  NewServerLogEntry,
  ServerLogEntry,
  ShipmentView,
  StressResults,
  StressTest,
} from "../types.ts";
import { buildBurst } from "../utils/burst.ts";
import { checkConsistency } from "../utils/consistency.ts";
import { eventId, shipmentLabel, shipmentId } from "../utils/labels.ts";
import { rejectedLogEntry, scanLogEntry } from "../utils/log-entries.ts";
import { sendingOrder } from "../utils/sending-order.ts";
import { summarise } from "../utils/stats.ts";

export function useTrackingDemo() {
  const [isOnline, setIsOnline] = useState(true);
  const [networkConditions, setNetworkConditions] = useState<NetworkConditions>(DEFAULT_NETWORK_CONDITIONS);
  const [queuedScans, setQueuedScans] = useState<DriverScan[]>([]);
  const [serverLog, setServerLog] = useState<ServerLogEntry[]>([]);
  const [shipments, setShipments] = useState<ShipmentView[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [stressResults, setStressResults] = useState<StressResults>({});
  const [error, setError] = useState<string | null>(null);
  const nextEventNumber = useRef(1);
  const nextBurstShipmentNumber = useRef(FIRST_BURST_SHIPMENT_NUMBER);
  const nextLogId = useRef(1);

  useEffect(() => {
    fetchShipments().then(setShipments, (cause: Error) => setError(cause.message));
  }, []);

  function appendLog(entry: NewServerLogEntry) {
    const withId = { ...entry, id: nextLogId.current++ };
    setServerLog((previous) => [withId, ...previous].slice(0, MAX_LOG_ENTRIES));
  }

  function recordStressResult(test: StressTest, entry: NewServerLogEntry) {
    appendLog(entry);
    setStressResults((previous) => ({ ...previous, [test]: entry }));
  }

  async function run(action: () => Promise<void>) {
    setIsBusy(true);
    setError(null);
    try {
      await action();
      setShipments(await fetchShipments());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setIsBusy(false);
    }
  }

  async function deliverOneByOne(scans: readonly DriverScan[]) {
    for (const scan of scans) {
      appendLog(scanLogEntry(await sendScan(scan)));
    }
  }

  async function clearEverything() {
    await resetDemoData();
    setQueuedScans([]);
    setServerLog([]);
    setStressResults({});
    setIsOnline(true);
    nextEventNumber.current = 1;
    nextBurstShipmentNumber.current = FIRST_BURST_SHIPMENT_NUMBER;
  }

  function scanParcel(forShipment: string, status: ShipmentStatus) {
    const scan: DriverScan = {
      eventId: eventId(nextEventNumber.current++),
      shipmentId: forShipment,
      status,
      scannedAt: new Date().toISOString(),
    };

    if (!isOnline) {
      setQueuedScans((previous) => [...previous, scan]);
      return;
    }

    void run(() => deliverOneByOne([scan]));
  }

  function goOffline() {
    setIsOnline(false);
  }

  function goOnline() {
    const toSend = sendingOrder(queuedScans, networkConditions);
    setIsOnline(true);
    setQueuedScans([]);

    void run(() => deliverOneByOne(toSend));
  }

  function replayBriefExample() {
    void run(async () => {
      await clearEverything();
      nextEventNumber.current = FIRST_EVENT_NUMBER_AFTER_BRIEF;
      await deliverOneByOne(BRIEF_SCANS);
    });
  }

  function fireParallelBurst() {
    const burstShipment = shipmentId(nextBurstShipmentNumber.current++);
    const scans = buildBurst(burstShipment, nextEventNumber.current, BURST_COPIES_PER_SCAN);
    nextEventNumber.current += scans.length / BURST_COPIES_PER_SCAN;

    void run(async () => {
      const startedAt = performance.now();
      const results = await Promise.all(scans.map(sendScan));
      const totalMs = performance.now() - startedAt;

      results.forEach((result) => appendLog(scanLogEntry(result)));
      const shipment = (await fetchShipments()).find((candidate) => candidate.shipmentId === burstShipment);
      const applied = results.filter(({ result }) => result.outcome === ScanOutcome.APPLIED).length;

      recordStressResult("burst", {
        tone: "burst",
        label: "Burst",
        title: `${scans.length} requests for ${shipmentLabel(burstShipment)} at the same moment`,
        detail: `Answered in ${Math.round(totalMs)} ms. ${applied} applied, ${shipment?.history.length ?? 0} stored, ended at ${shipment ? STATUS_LABELS[shipment.status] : "unknown"}.`,
      });
    });
  }

  function sendMalformedScan() {
    void run(async () => {
      recordStressResult("malformed", rejectedLogEntry(await sendMalformedScans([MALFORMED_SCAN])));
    });
  }

  function verifyConsistency() {
    void run(async () => {
      const report = checkConsistency(await fetchShipments());
      const matches = report.mismatches.length === 0;

      recordStressResult("consistency", {
        tone: matches ? "verified" : "mismatch",
        label: matches ? "Verified" : "Mismatch",
        title: `Replayed ${report.scansReplayed} stored scans through the B1 function`,
        detail: matches
          ? `All ${report.shipmentsChecked} shipments in the database match the replay.`
          : report.mismatches.join(" · "),
      });
    });
  }

  function resetAll() {
    void run(clearEverything);
  }

  return {
    isOnline,
    networkConditions,
    queuedScans,
    serverLog,
    shipments,
    stats: summarise(serverLog),
    stressResults,
    isBusy,
    error,
    scanParcel,
    goOffline,
    goOnline,
    setNetworkConditions,
    replayBriefExample,
    fireParallelBurst,
    sendMalformedScan,
    verifyConsistency,
    resetAll,
  };
}
