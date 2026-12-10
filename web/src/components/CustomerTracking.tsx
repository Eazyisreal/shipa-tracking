import { SHIPMENT_JOURNEY } from "../../../src/domains/shipment/constants.ts";
import { STATUS_LABELS } from "../constants.ts";
import type { ShipmentView } from "../types.ts";
import { eventLabel, shipmentLabel } from "../utils/labels.ts";
import { clockTime } from "../utils/time.ts";

export function CustomerTracking({ shipments }: { shipments: readonly ShipmentView[] }) {
  if (shipments.length === 0) {
    return <p className="empty">No shipments yet. Scan one on the driver's phone.</p>;
  }

  return (
    <div className="tracking-list">
      {shipments.map((shipment) => (
        <TrackingCard key={shipment.shipmentId} shipment={shipment} />
      ))}
    </div>
  );
}

function TrackingCard({ shipment }: { shipment: ShipmentView }) {
  const reachedStage = SHIPMENT_JOURNEY.indexOf(shipment.status);
  const appliedAt = new Map(
    shipment.history.filter((entry) => entry.applied).map((entry) => [entry.status, entry.scannedAt]),
  );
  const notApplied = shipment.history.filter((entry) => !entry.applied).length;

  return (
    <article className="tracking-card">
      <header className="tracking-header">
        <span className="tracking-parcel">{shipmentLabel(shipment.shipmentId)}</span>
        <span className="tracking-updated">Updated {clockTime(shipment.lastScanAt)}</span>
      </header>
      <p className="tracking-status">{STATUS_LABELS[shipment.status]}</p>

      <ol className="timeline">
        {SHIPMENT_JOURNEY.map((status, stage) => (
          <li key={status} className={stage <= reachedStage ? "reached" : ""}>
            <span className="timeline-dot" />
            <span className="timeline-label">{STATUS_LABELS[status]}</span>
            <span className="timeline-time">{appliedAt.has(status) ? clockTime(appliedAt.get(status)!) : ""}</span>
          </li>
        ))}
      </ol>

      <details className="history">
        <summary>
          Behind the scenes · {storedScans(shipment.history.length)}
          {notApplied > 0 && `, ${notApplied} not applied`}
        </summary>
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Status</th>
              <th>Scanned</th>
              <th>Received</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {shipment.history.map((entry) => (
              <tr key={`${entry.eventId}-${entry.status}`} className={entry.applied ? "" : "not-applied"}>
                <td>{eventLabel(entry.eventId)}</td>
                <td>{STATUS_LABELS[entry.status]}</td>
                <td className="mono">{clockTime(entry.scannedAt)}</td>
                <td className="mono">{clockTime(entry.receivedAt)}</td>
                <td>{entry.applied ? "Applied" : "Kept, not applied"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </article>
  );
}

function storedScans(count: number): string {
  return count === 1 ? "1 stored scan" : `${count} stored scans`;
}
