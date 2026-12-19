import { addDays, daysBetween } from './dates.ts';
import { isPaused } from './recommend.ts';
import type { CareFlag, Medicine, Order, Product, ProgressAnswer, Reminder, ShelfProduct } from './types.ts';

export const REFILL_DAYS_BEFORE = 5;
export const PROGRESS_EVERY_DAYS = 28;

/** Pack size divided by typical daily use, counted from when she opened the current pack. */
export function runOutDate(item: ShelfProduct, product: Product): string {
  return addDays(item.packOpenedOn, Math.floor(product.packSize / product.dailyUse));
}

export function medicineRunOutDate(medicine: Medicine): string {
  return addDays(medicine.packOpenedOn, Math.floor(medicine.packSize / medicine.timesPerDay));
}

interface ReminderInput {
  shelf: ShelfProduct[];
  medicines: Medicine[];
  products: Product[];
  orders: Order[];
  progress: ProgressAnswer[];
  flags: CareFlag[];
  shown: Reminder[];
  today: string;
}

function daysLeftText(today: string, runOut: string): string {
  const days = Math.max(0, daysBetween(today, runOut));
  return `${days} day${days === 1 ? '' : 's'}`;
}

/**
 * Today's one Reminder. If one was already shown today, that one again; otherwise the most
 * urgent due one she has not acted on: medicine refill, product refill, progress check, reapply.
 * A reminder left open on an earlier day comes back. No product refill while a Care flag pauses it.
 */
export function todaysReminder(input: ReminderInput): Reminder | null {
  const { shelf, medicines, products, orders, progress, flags, shown, today } = input;
  const alreadyToday = shown.find((r) => r.on === today);
  if (alreadyToday) return alreadyToday;

  const doneKeys = new Set(shown.filter((r) => r.done).map((r) => r.key));
  const onItsWay = (itemId: string) => orders.some((o) => o.itemId === itemId && o.status !== 'delivered');
  const candidates: Omit<Reminder, 'on'>[] = [];

  for (const m of medicines) {
    const runOut = medicineRunOutDate(m);
    if (!onItsWay(m.id) && daysBetween(today, runOut) <= REFILL_DAYS_BEFORE) {
      candidates.push({
        key: `medicine-refill:${m.id}:${runOut}`,
        kind: 'medicine-refill',
        itemId: m.id,
        message: `${m.name} ${m.dose} runs out in about ${daysLeftText(today, runOut)}. Reorder before you run out.`,
      });
    }
  }

  const productOf = (id: string) => products.find((p) => p.id === id);

  for (const item of shelf) {
    const p = productOf(item.productId);
    if (!p || isPaused(p, flags)) continue;
    const runOut = runOutDate(item, p);
    if (!onItsWay(p.id) && daysBetween(today, runOut) <= REFILL_DAYS_BEFORE) {
      candidates.push({
        key: `refill:${p.id}:${runOut}`,
        kind: 'refill',
        itemId: p.id,
        message: `${p.name} runs out in about ${daysLeftText(today, runOut)}. Reorder for home delivery?`,
      });
    }
  }

  for (const item of shelf) {
    const p = productOf(item.productId);
    if (!p) continue;
    const due = Math.floor(daysBetween(item.startedOn, today) / PROGRESS_EVERY_DAYS);
    const answered = progress.filter((a) => a.productId === p.id).length;
    if (due >= 1 && answered < due) {
      candidates.push({
        key: `progress:${p.id}:${answered + 1}`,
        kind: 'progress',
        itemId: p.id,
        check: answered + 1,
        message: `You have used ${p.name} for ${(answered + 1) * 4} weeks. Is it working?`,
      });
    }
  }

  for (const item of shelf) {
    const p = productOf(item.productId);
    if (!p?.reapplyDaily) continue;
    candidates.push({
      key: `reapply:${p.id}:${today}`,
      kind: 'reapply',
      itemId: p.id,
      message: `Heading out? Reapply ${p.name} every 3 hours.`,
    });
  }

  const next = candidates.find((c) => !doneKeys.has(c.key));
  return next ? { ...next, on: today } : null;
}
