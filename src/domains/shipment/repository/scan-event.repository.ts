import type { ModelStatic, Transaction } from "sequelize";
import type { IScanEvent, IScanEventRepository, IStoredScanEvent } from "../interface.ts";
import type { ScanEvent } from "../models/index.ts";
import type { CreateIfNewResult, ScanEventRepositoryProps } from "../types.ts";

export class ScanEventRepository implements IScanEventRepository {
  private readonly scanEventModel: ModelStatic<ScanEvent>;

  constructor(props: ScanEventRepositoryProps) {
    this.scanEventModel = props.scanEventModel;
  }

  async createIfNew(scan: IScanEvent, transaction: Transaction): Promise<CreateIfNewResult> {
    const [scanEvent, isNew] = await this.scanEventModel.findOrCreate({
      where: { eventId: scan.eventId, status: scan.status },
      defaults: { ...scan, applied: false },
      transaction,
    });

    return { scanEvent: scanEvent.get({ plain: true }), isNew };
  }

  async markApplied(id: number, transaction: Transaction): Promise<void> {
    await this.scanEventModel.update({ applied: true }, { where: { id }, transaction });
  }

  async findAllInArrivalOrder(): Promise<IStoredScanEvent[]> {
    return this.scanEventModel.findAll({ order: [["id", "ASC"]], raw: true });
  }

  async deleteAll(transaction: Transaction): Promise<void> {
    await this.scanEventModel.destroy({ where: {}, transaction });
  }
}
