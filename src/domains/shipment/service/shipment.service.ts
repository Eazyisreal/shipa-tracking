import type { Sequelize, Transaction } from "sequelize";
import { groupBy } from "../../../commons/utils/group-by.ts";
import { ScanOutcome } from "../enums.ts";
import type {
  IScanEvent,
  IScanEventRepository,
  IScanResult,
  IShipmentRepository,
  IShipmentService,
  IShipmentWithHistory,
} from "../interface.ts";
import type { ShipmentServiceProps } from "../types.ts";
import { statusesThatCanMoveTo, toHistoryEntry, toScanResult, toShipment } from "../utilities/index.ts";

export class ShipmentService implements IShipmentService {
  private readonly database: Sequelize;
  private readonly scanEventRepository: IScanEventRepository;
  private readonly shipmentRepository: IShipmentRepository;

  constructor(props: ShipmentServiceProps) {
    this.database = props.database;
    this.scanEventRepository = props.scanEventRepository;
    this.shipmentRepository = props.shipmentRepository;
  }

  async recordScans(scans: IScanEvent[]): Promise<IScanResult[]> {
    const results: IScanResult[] = [];

    for (const scan of scans) {
      const outcome = await this.recordScan(scan);
      results.push(toScanResult(scan, outcome));
    }

    return results;
  }

  async listShipments(): Promise<IShipmentWithHistory[]> {
    const [shipments, scanEvents] = await Promise.all([
      this.shipmentRepository.findAll(),
      this.scanEventRepository.findAllInArrivalOrder(),
    ]);
    const scanEventsByShipment = groupBy(scanEvents, (scanEvent) => scanEvent.shipmentId);

    return shipments.map((shipment) => ({
      ...shipment,
      history: (scanEventsByShipment.get(shipment.shipmentId) ?? []).map(toHistoryEntry),
    }));
  }

  async deleteAll(): Promise<void> {
    await this.database.transaction(async (transaction) => {
      await this.scanEventRepository.deleteAll(transaction);
      await this.shipmentRepository.deleteAll(transaction);
    });
  }

  private async recordScan(scan: IScanEvent): Promise<ScanOutcome> {
    return this.database.transaction(async (transaction) => {
      const { scanEvent, isNew } = await this.scanEventRepository.createIfNew(scan, transaction);
      if (!isNew) return ScanOutcome.DUPLICATE;

      const movedForward = await this.moveShipmentForward(scan, transaction);
      if (!movedForward) return ScanOutcome.NOT_FORWARD;

      await this.scanEventRepository.markApplied(scanEvent.id, transaction);
      return ScanOutcome.APPLIED;
    });
  }

  private async moveShipmentForward(scan: IScanEvent, transaction: Transaction): Promise<boolean> {
    const shipment = toShipment(scan);

    const isNewShipment = await this.shipmentRepository.createIfMissing(shipment, transaction);
    if (isNewShipment) return true;

    const allowedCurrentStatuses = statusesThatCanMoveTo(scan.status);
    if (allowedCurrentStatuses.length === 0) return false;

    return this.shipmentRepository.moveForward({ shipment, allowedCurrentStatuses }, transaction);
  }
}
