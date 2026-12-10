import { useState } from "react";
import { SHIPMENT_JOURNEY } from "../../../src/domains/shipment/constants.ts";
import type { ShipmentStatus } from "../../../src/domains/shipment/enums.ts";
import { PHONE_SHIPMENTS, STATUS_LABELS } from "../constants.ts";
import type { DriverScan, NetworkConditions } from "../types.ts";
import { eventLabel, shipmentLabel } from "../utils/labels.ts";

type DriverPhoneProps = {
  isOnline: boolean;
  isBusy: boolean;
  networkConditions: NetworkConditions;
  queuedScans: readonly DriverScan[];
  onScan: (shipmentId: string, status: ShipmentStatus) => void;
  onGoOffline: () => void;
  onGoOnline: () => void;
  onChangeConditions: (conditions: NetworkConditions) => void;
};

export function DriverPhone(props: DriverPhoneProps) {
  const [shipment, setShipment] = useState<string>(PHONE_SHIPMENTS[0]);
  const { networkConditions, onChangeConditions } = props;

  return (
    <div className="phone">
      <div className="phone-notch" />
      <div className="phone-bar">
        <span className="phone-app">Driver</span>
        <span className={props.isOnline ? "signal" : "signal signal-off"}>
          <span className="signal-dot" />
          {props.isOnline ? "Online" : "No signal"}
        </span>
      </div>

      <p className="phone-label">Shipment</p>
      <div className="segmented" role="group" aria-label="Shipment">
        {PHONE_SHIPMENTS.map((id) => (
          <button key={id} className={id === shipment ? "selected" : ""} onClick={() => setShipment(id)}>
            {shipmentLabel(id)}
          </button>
        ))}
      </div>

      <p className="phone-label">Scan</p>
      <div className="scan-buttons">
        {SHIPMENT_JOURNEY.map((status) => (
          <button key={status} className="scan-button" disabled={props.isBusy} onClick={() => props.onScan(shipment, status)}>
            {STATUS_LABELS[status]}
          </button>
        ))}
      </div>

      <div className="network">
        {props.isOnline ? (
          <button className="network-button" disabled={props.isBusy} onClick={props.onGoOffline}>
            Lose signal
          </button>
        ) : (
          <button className="network-button network-back" disabled={props.isBusy} onClick={props.onGoOnline}>
            Signal back · send {props.queuedScans.length}
          </button>
        )}

        <label className="toggle">
          <input
            type="checkbox"
            checked={networkConditions.repliesGetLost}
            onChange={(event) => onChangeConditions({ ...networkConditions, repliesGetLost: event.target.checked })}
          />
          <span>Replies get lost, so each scan is sent twice</span>
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={networkConditions.outOfOrderOnReconnect}
            onChange={(event) =>
              onChangeConditions({ ...networkConditions, outOfOrderOnReconnect: event.target.checked })
            }
          />
          <span>Waiting scans arrive newest first</span>
        </label>
      </div>

      <p className="phone-label">Outbox {props.queuedScans.length > 0 && `· ${props.queuedScans.length}`}</p>
      {props.queuedScans.length === 0 ? (
        <p className="phone-empty">{props.isOnline ? "Scans go straight out." : "Scan something. It waits here."}</p>
      ) : (
        <ol className="outbox">
          {props.queuedScans.map((scan) => (
            <li key={scan.eventId}>
              <span>{eventLabel(scan.eventId)}</span>
              <span>{shipmentLabel(scan.shipmentId)}</span>
              <span>{STATUS_LABELS[scan.status]}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
