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

export class ScanEvent extends Model<InferAttributes<ScanEvent>, InferCreationAttributes<ScanEvent>> {
  declare id: CreationOptional<number>;
  declare eventId: string;
  declare shipmentId: string;
  declare status: ShipmentStatus;
  declare scannedAt: Date;
  declare receivedAt: CreationOptional<Date>;
  declare applied: boolean;
}

export function initScanEventModel(database: Sequelize): ModelStatic<ScanEvent> {
  return ScanEvent.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      eventId: { type: DataTypes.STRING(100), allowNull: false },
      shipmentId: { type: DataTypes.STRING(100), allowNull: false },
      status: { type: DataTypes.ENUM(...Object.values(ShipmentStatus)), allowNull: false },
      scannedAt: { type: DataTypes.DATE, allowNull: false },
      receivedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      applied: { type: DataTypes.BOOLEAN, allowNull: false },
    },
    {
      sequelize: database,
      tableName: "scan_events",
      underscored: true,
      timestamps: false,
      indexes: [
        { name: "scan_events_event_id_status", unique: true, fields: ["event_id", "status"] },
        { name: "scan_events_shipment_id", fields: ["shipment_id"] },
      ],
    },
  );
}
