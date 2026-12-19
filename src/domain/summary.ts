import { CONCERN_LABELS, SIGN_LABELS } from './catalogue.ts';
import { daysBetween } from './dates.ts';
import { missedDoses } from './doses.ts';
import type { CareFlag, CheckIn, Concern, CustomItem, DoseLog, Medicine, Product, ProgressAnswer, ShelfProduct } from './types.ts';

export interface SummaryInput {
  flag: CareFlag;
  name: string;
  age: number;
  issues: Concern[];
  checkIns: CheckIn[];
  shelf: ShelfProduct[];
  custom: CustomItem[];
  medicines: Medicine[];
  doseLog: DoseLog[];
  products: Product[];
  progress: ProgressAnswer[];
  today: string;
}

function weeks(from: string, to: string): string {
  const w = Math.max(0, Math.floor(daysBetween(from, to) / 7));
  return `${w} week${w === 1 ? '' : 's'}`;
}

/** Plain-text summary she can show or share with the doctor. Facts she gave; no diagnosis. */
export function doctorSummary(input: SummaryInput): string {
  const { flag, today } = input;
  const signs = new Map<string, string>();
  for (const c of [...input.checkIns].sort((a, b) => a.on.localeCompare(b.on))) {
    for (const s of c.signs) if (!signs.has(s)) signs.set(s, c.on);
  }
  const noticed = [
    ...input.issues.map((i) => `- ${CONCERN_LABELS[i]} (her goal)`),
    ...[...signs].map(([s, since]) => `- ${SIGN_LABELS[s as keyof typeof SIGN_LABELS]}, first noted ${since}`),
  ];

  const products = input.shelf.map((item) => {
    const p = input.products.find((x) => x.id === item.productId);
    const answers = input.progress.filter((a) => a.productId === item.productId).map((a) => a.answer);
    return `- ${p?.name ?? item.productId}: ${weeks(item.startedOn, today)}${answers.length ? `; her check-ins: ${answers.join(', ')}` : ''}`;
  });
  const custom = input.custom.map((c) => `- ${c.name} (added ${c.addedOn})`);
  const medicines = input.medicines.map(
    (m) => `- ${m.name} ${m.dose}, ${m.timesPerDay}x a day, ${weeks(m.startedOn, today)}; missed in past week: ${missedDoses(m, input.doseLog, today)}`,
  );

  return [
    `Health summary for ${input.name}, age ${input.age}, ${today}`,
    `Reason for visit: ${flag.message.split('. ')[0]}.`,
    '',
    'What she has noticed:',
    ...(noticed.length ? noticed : ['- Nothing reported']),
    '',
    'Products and supplements:',
    ...(products.length || custom.length ? [...products, ...custom] : ['- None']),
    ...(medicines.length ? ['', 'Prescription medicines:', ...medicines] : []),
    '',
    'Self-reported by the patient. Not a diagnosis.',
  ].join('\n');
}
