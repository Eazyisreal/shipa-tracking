import express, { type Express } from "express";
import { errorHandler } from "./commons/middleware/error-handler.ts";
import type { AppOptions, Container } from "./commons/types.ts";
import { createShipmentRouter } from "./routers/shipment.router.ts";

export function createApp(container: Container, options: AppOptions): Express {
  const app = express();

  app.use(express.json({ limit: "256kb" }));
  app.use("/api", createShipmentRouter(container.shipmentController, options));
  app.use(errorHandler);

  return app;
}
