import type { ModelStatic, Sequelize } from "sequelize";
import type { ShipmentStatus } from "./enums.ts";
import type {
  IScanEventRepository,
  IShipment,
  IShipmentRepository,
  IShipmentService,
  IStoredScanEvent,
} from "./interface.ts";
import type { ScanEvent, Shipment } from "./models/index.ts";

export type CreateIfNewResult = {
  scanEvent: IStoredScanEvent;
  isNew: boolean;
};

export type MoveForwardProps = {
  shipment: IShipment;
  allowedCurrentStatuses: ShipmentStatus[];
};

export type ShipmentModels = {
  scanEventModel: ModelStatic<ScanEvent>;
  shipmentModel: ModelStatic<Shipment>;
};

export type ScanEventRepositoryProps = Pick<ShipmentModels, "scanEventModel">;

export type ShipmentRepositoryProps = Pick<ShipmentModels, "shipmentModel">;

export type ShipmentServiceProps = {
  database: Sequelize;
  scanEventRepository: IScanEventRepository;
  shipmentRepository: IShipmentRepository;
};

export type ShipmentControllerProps = {
  shipmentService: IShipmentService;
};
