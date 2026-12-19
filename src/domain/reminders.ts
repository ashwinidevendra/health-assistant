import { addDays, daysBetween } from './dates.ts';
import { isPaused } from './recommend.ts';
import type { CareFlag, Order, Product, ProgressAnswer, Reminder, RoutineItem } from './types.ts';

export const REFILL_DAYS_BEFORE = 5;
export const PROGRESS_EVERY_DAYS = 28;

/** Pack size divided by typical daily use, counted from when she opened the current pack. */
export function runOutDate(item: RoutineItem, product: Product): string {
  return addDays(item.packOpenedOn, Math.floor(product.packSize / product.dailyUse));
}

interface ReminderInput {
  routine: RoutineItem[];
  products: Product[];
  orders: Order[];
  progress: ProgressAnswer[];
  flags: CareFlag[];
  shown: Reminder[];
  today: string;
}

/**
 * Today's one Reminder. If one was already shown today, that one again;
 * otherwise the most urgent due one she has not acted on: refill, then progress check, then reapply.
 * A reminder left open on an earlier day comes back. No refill while a Care flag pauses the product.
 */
export function todaysReminder(input: ReminderInput): Reminder | null {
  const { routine, products, orders, progress, flags, shown, today } = input;
  const alreadyToday = shown.find((r) => r.on === today);
  if (alreadyToday) return alreadyToday;

  const doneKeys = new Set(shown.filter((r) => r.done).map((r) => r.key));
  const product = (id: string) => products.find((p) => p.id === id);
  const candidates: Omit<Reminder, 'on'>[] = [];

  for (const item of routine) {
    const p = product(item.productId);
    if (!p || isPaused(p, flags)) continue;
    const runOut = runOutDate(item, p);
    const reordered = orders.some((o) => o.productId === p.id && o.status !== 'delivered');
    if (!reordered && daysBetween(today, runOut) <= REFILL_DAYS_BEFORE) {
      const daysLeft = Math.max(0, daysBetween(today, runOut));
      candidates.push({
        key: `refill:${p.id}:${runOut}`,
        kind: 'refill',
        productId: p.id,
        message: `${p.name} runs out in about ${daysLeft} day${daysLeft === 1 ? '' : 's'}. Reorder for home delivery?`,
      });
    }
  }

  for (const item of routine) {
    const p = product(item.productId);
    if (!p) continue;
    const check = Math.floor(daysBetween(item.startedOn, today) / PROGRESS_EVERY_DAYS);
    const answered = progress.filter((a) => a.productId === p.id).length;
    if (check >= 1 && answered < check) {
      candidates.push({
        key: `progress:${p.id}:${answered + 1}`,
        kind: 'progress',
        productId: p.id,
        check: answered + 1,
        message: `You have used ${p.name} for ${(answered + 1) * 4} weeks. Is it working?`,
      });
    }
  }

  for (const item of routine) {
    const p = product(item.productId);
    if (!p?.reapplyDaily) continue;
    candidates.push({
      key: `reapply:${p.id}:${today}`,
      kind: 'reapply',
      productId: p.id,
      message: `Out today? Reapply ${p.name} every 3 hours.`,
    });
  }

  const next = candidates.find((c) => !doneKeys.has(c.key));
  return next ? { ...next, on: today } : null;
}
