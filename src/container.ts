import { connectDatabase } from "./commons/database.ts";
import type { Container } from "./commons/types.ts";
import {
  initShipmentModels,
  ScanEventRepository,
  ShipmentController,
  ShipmentRepository,
  ShipmentService,
} from "./domains/shipment/index.ts";

export function buildContainer(databaseUrl: string): Container {
  const database = connectDatabase(databaseUrl);
  const { scanEventModel, shipmentModel } = initShipmentModels(database);

  const shipmentService = new ShipmentService({
    database,
    scanEventRepository: new ScanEventRepository({ scanEventModel }),
    shipmentRepository: new ShipmentRepository({ shipmentModel }),
  });

  return {
    database,
    shipmentController: new ShipmentController({ shipmentService }),
  };
}
