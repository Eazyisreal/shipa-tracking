import type { Sequelize } from "sequelize";
import type { IShipmentController } from "../domains/shipment/index.ts";

export type ValidationIssue = {
  path: string;
  message: string;
};

export type AppOptions = {
  allowDemoReset: boolean;
};

export type Container = {
  database: Sequelize;
  shipmentController: IShipmentController;
};
