import { z } from "zod";
import { MAX_SCANS_PER_REQUEST } from "./constants.ts";
import { ShipmentStatus } from "./enums.ts";

const scanEventSchema = z.object({
  eventId: z.string().trim().min(1).max(100),
  shipmentId: z.string().trim().min(1).max(100),
  status: z.enum(ShipmentStatus),
  scannedAt: z.iso.datetime({ offset: true }).transform((value) => new Date(value)),
});

export const scanBatchSchema = z.array(scanEventSchema).min(1).max(MAX_SCANS_PER_REQUEST);
