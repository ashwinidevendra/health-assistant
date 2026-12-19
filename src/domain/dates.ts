const DAY_MS = 86_400_000;

function toUtc(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00Z`);
}

export function addDays(isoDate: string, days: number): string {
  return new Date(toUtc(isoDate) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

/** On reopening: the real date, unless the demo clock is already ahead of it. */
export function resumeToday(savedToday: string, realToday: string): string {
  return savedToday > realToday ? savedToday : realToday;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
