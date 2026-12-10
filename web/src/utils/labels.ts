const EVENT_ID = /^(?:e|event-)(\d+)$/i;
const SHIPMENT_ID = /^(?:s|shipment-)(\d+)$/i;

export function eventLabel(eventId: string): string {
  const match = EVENT_ID.exec(eventId);
  return match ? `Event ${match[1]}` : eventId;
}

export function shipmentLabel(shipmentId: string): string {
  const match = SHIPMENT_ID.exec(shipmentId);
  return match ? `Shipment ${match[1]}` : shipmentId;
}

export function eventId(number: number): string {
  return `event-${number}`;
}

export function shipmentId(number: number): string {
  return `shipment-${number}`;
}
