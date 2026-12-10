import type { Request, Response } from "express";
import { HttpStatus } from "../../../commons/constants.ts";
import type { IScanEvent, IShipmentController, IShipmentService } from "../interface.ts";
import type { ShipmentControllerProps } from "../types.ts";

export class ShipmentController implements IShipmentController {
  private readonly shipmentService: IShipmentService;

  constructor(props: ShipmentControllerProps) {
    this.shipmentService = props.shipmentService;
  }

  recordScans = async (request: Request, response: Response): Promise<void> => {
    const scans = request.body as IScanEvent[];
    const results = await this.shipmentService.recordScans(scans);

    response.status(HttpStatus.OK).json({ results });
  };

  listShipments = async (_request: Request, response: Response): Promise<void> => {
    const shipments = await this.shipmentService.listShipments();

    response.status(HttpStatus.OK).json({ shipments });
  };

  resetDemoData = async (_request: Request, response: Response): Promise<void> => {
    await this.shipmentService.deleteAll();

    response.status(HttpStatus.NO_CONTENT).end();
  };
}
