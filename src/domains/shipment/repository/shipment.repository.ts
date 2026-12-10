import { Op, type ModelStatic, type Transaction } from "sequelize";
import type { IShipment, IShipmentRepository } from "../interface.ts";
import type { Shipment } from "../models/index.ts";
import type { MoveForwardProps, ShipmentRepositoryProps } from "../types.ts";

export class ShipmentRepository implements IShipmentRepository {
  private readonly shipmentModel: ModelStatic<Shipment>;

  constructor(props: ShipmentRepositoryProps) {
    this.shipmentModel = props.shipmentModel;
  }

  async createIfMissing(shipment: IShipment, transaction: Transaction): Promise<boolean> {
    const [, isNew] = await this.shipmentModel.findOrCreate({
      where: { shipmentId: shipment.shipmentId },
      defaults: shipment,
      transaction,
    });

    return isNew;
  }

  async moveForward(
    { shipment, allowedCurrentStatuses }: MoveForwardProps,
    transaction: Transaction,
  ): Promise<boolean> {
    const [updatedRows] = await this.shipmentModel.update(
      { status: shipment.status, lastScanAt: shipment.lastScanAt },
      {
        where: {
          shipmentId: shipment.shipmentId,
          status: { [Op.in]: allowedCurrentStatuses },
        },
        transaction,
      },
    );

    return updatedRows === 1;
  }

  async findAll(): Promise<IShipment[]> {
    return this.shipmentModel.findAll({ order: [["shipmentId", "ASC"]], raw: true });
  }

  async deleteAll(transaction: Transaction): Promise<void> {
    await this.shipmentModel.destroy({ where: {}, transaction });
  }
}
