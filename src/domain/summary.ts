import { CONCERN_LABELS } from './catalogue.ts';
import { daysBetween } from './dates.ts';
import type { CareFlag, Product, Profile, ProgressAnswer, RoutineItem, SymptomDuration } from './types.ts';

const DURATION_LABELS: Record<SymptomDuration, string> = {
  'under-3-months': 'under 3 months',
  '3-to-12-months': '3 to 12 months',
  'over-a-year': 'over a year',
};

/** Plain-text summary she can show or share with the doctor. Facts she gave; no diagnosis. */
export function doctorSummary(
  flag: CareFlag,
  profile: Profile,
  routine: RoutineItem[],
  products: Product[],
  progress: ProgressAnswer[],
  today: string,
): string {
  const symptoms = [
    ...profile.concerns.map((c) => CONCERN_LABELS[c]),
    ...(profile.irregularPeriods ? ['Irregular periods'] : []),
    ...(profile.heavyPeriods ? ['Heavy periods'] : []),
    ...(profile.tiredOften ? ['Feeling tired often'] : []),
    ...(profile.newFacialHair ? ['New facial hair'] : []),
    ...(profile.acneOnJaw ? ['Acne mostly along the jawline'] : []),
  ];

  const tried = routine.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    const weeks = Math.max(0, Math.floor(daysBetween(item.startedOn, today) / 7));
    const answers = progress.filter((a) => a.productId === item.productId).map((a) => a.answer);
    const result = answers.length ? `; her check-ins: ${answers.join(', ')}` : '';
    return `- ${product?.name ?? item.productId}: ${weeks} week${weeks === 1 ? '' : 's'}${result}`;
  });

  return [
    `Health summary for ${profile.name}, ${today}`,
    `Reason for visit: ${flag.message.split('. ')[0]}.`,
    '',
    'What she has noticed:',
    ...symptoms.map((s) => `- ${s}`),
    `How long: ${DURATION_LABELS[profile.symptomDuration]}`,
    '',
    'Products tried:',
    ...(tried.length ? tried : ['- None through the app']),
    ...(profile.currentProducts.trim() ? [`- Also using: ${profile.currentProducts.trim()}`] : []),
    '',
    'Self-reported by the patient. Not a diagnosis.',
  ].join('\n');
}
