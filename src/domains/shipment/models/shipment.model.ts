import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type ModelStatic,
  type Sequelize,
} from "sequelize";
import { ShipmentStatus } from "../enums.ts";

export class Shipment extends Model<InferAttributes<Shipment>, InferCreationAttributes<Shipment>> {
  declare shipmentId: string;
  declare status: ShipmentStatus;
  declare lastScanAt: Date;
  declare updatedAt: CreationOptional<Date>;
}

export function initShipmentModel(database: Sequelize): ModelStatic<Shipment> {
  return Shipment.init(
    {
      shipmentId: { type: DataTypes.STRING(100), primaryKey: true },
      status: { type: DataTypes.ENUM(...Object.values(ShipmentStatus)), allowNull: false },
      lastScanAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: DataTypes.DATE,
    },
    { sequelize: database, tableName: "shipments", underscored: true, createdAt: false },
  );
}
