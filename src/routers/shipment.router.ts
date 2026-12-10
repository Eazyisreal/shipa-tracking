import { Router } from "express";
import { validateBody } from "../commons/middleware/validate-body.ts";
import type { AppOptions } from "../commons/types.ts";
import { scanBatchSchema, type IShipmentController } from "../domains/shipment/index.ts";

export function createShipmentRouter(shipmentController: IShipmentController, options: AppOptions): Router {
  const router = Router();

  router.post("/scans", validateBody(scanBatchSchema), shipmentController.recordScans);
  router.get("/shipments", shipmentController.listShipments);

  if (options.allowDemoReset) {
    router.delete("/demo-data", shipmentController.resetDemoData);
  }

  return router;
}
