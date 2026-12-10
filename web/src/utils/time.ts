export function clockTime(isoTime: string): string {
  return new Date(isoTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

export function onBriefDayAt(hour: number): string {
  return new Date(2026, 11, 9, hour).toISOString();
}

export function milliseconds(value: number): string {
  return `${Math.round(value)} ms`;
}
