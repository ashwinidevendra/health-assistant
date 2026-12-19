import { addDays } from './dates.ts';
import type { DoseLog, Medicine } from './types.ts';

export const MISSED_DOSE_WINDOW_DAYS = 7;
export const MISSED_DOSE_LIMIT = 3;

export function takenOn(log: DoseLog[], medicineId: string, day: string): number {
  return log.find((l) => l.medicineId === medicineId && l.on === day)?.taken ?? 0;
}

/** Doses not marked taken in the 7 full days before today (today is still in progress). */
export function missedDoses(medicine: Medicine, log: DoseLog[], today: string): number {
  let missed = 0;
  for (let back = 1; back <= MISSED_DOSE_WINDOW_DAYS; back++) {
    const day = addDays(today, -back);
    if (day < medicine.startedOn) break;
    missed += Math.max(0, medicine.timesPerDay - takenOn(log, medicine.id, day));
  }
  return missed;
}
