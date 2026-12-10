import type { Sequelize } from "sequelize";
import type { ShipmentModels } from "../types.ts";
import { initScanEventModel } from "./scan-event.model.ts";
import { initShipmentModel } from "./shipment.model.ts";

export { ScanEvent } from "./scan-event.model.ts";
export { Shipment } from "./shipment.model.ts";

export function initShipmentModels(database: Sequelize): ShipmentModels {
  return {
    scanEventModel: initScanEventModel(database),
    shipmentModel: initShipmentModel(database),
  };
}
