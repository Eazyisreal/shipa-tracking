import type { Request, Response } from "express";
import type { Transaction } from "sequelize";
import type { ScanOutcome, ShipmentStatus } from "./enums.ts";
import type { CreateIfNewResult, MoveForwardProps } from "./types.ts";

export interface IScanEvent {
  eventId: string;
  shipmentId: string;
  status: ShipmentStatus;
  scannedAt: Date;
}

export interface IStoredScanEvent extends IScanEvent {
  id: number;
  receivedAt: Date;
  applied: boolean;
}

export interface IShipment {
  shipmentId: string;
  status: ShipmentStatus;
  lastScanAt: Date;
}

export interface IScanResult {
  eventId: string;
  shipmentId: string;
  status: ShipmentStatus;
  outcome: ScanOutcome;
}

export interface IShipmentHistoryEntry {
  eventId: string;
  status: ShipmentStatus;
  scannedAt: Date;
  receivedAt: Date;
  applied: boolean;
}

export interface IShipmentWithHistory extends IShipment {
  history: IShipmentHistoryEntry[];
}

export interface IScanEventRepository {
  createIfNew(scan: IScanEvent, transaction: Transaction): Promise<CreateIfNewResult>;
  markApplied(id: number, transaction: Transaction): Promise<void>;
  findAllInArrivalOrder(): Promise<IStoredScanEvent[]>;
  deleteAll(transaction: Transaction): Promise<void>;
}

export interface IShipmentRepository {
  createIfMissing(shipment: IShipment, transaction: Transaction): Promise<boolean>;
  moveForward(props: MoveForwardProps, transaction: Transaction): Promise<boolean>;
  findAll(): Promise<IShipment[]>;
  deleteAll(transaction: Transaction): Promise<void>;
}

export interface IShipmentService {
  recordScans(scans: IScanEvent[]): Promise<IScanResult[]>;
  listShipments(): Promise<IShipmentWithHistory[]>;
  deleteAll(): Promise<void>;
}

export interface IShipmentController {
  recordScans(request: Request, response: Response): Promise<void>;
  listShipments(request: Request, response: Response): Promise<void>;
  resetDemoData(request: Request, response: Response): Promise<void>;
}
