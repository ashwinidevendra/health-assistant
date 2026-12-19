import { MISSED_DOSE_LIMIT, missedDoses } from './doses.ts';
import type { CareFlag, CarePatternId, CheckIn, Concern, DoseLog, Medicine, ProgressAnswer, Sign } from './types.ts';

const NOT_A_DIAGNOSIS = 'This is not a diagnosis; a doctor can tell you what is going on.';

interface Pattern {
  id: CarePatternId;
  concern: Concern | null;
  doctor: string;
  message: string;
}

export interface CareInput {
  /** Her issues and the concerns of products on her shelf. */
  concerns: Concern[];
  checkIns: CheckIn[];
  progress: ProgressAnswer[];
  medicines: Medicine[];
  doseLog: DoseLog[];
  today: string;
}

function checkInPatterns(concerns: Concern[], signs: Sign[]): Pattern[] {
  const has = (s: Sign) => signs.includes(s);
  const hairFall = has('hair-fall') || concerns.includes('hair-fall');
  const patterns: Pattern[] = [];

  if (hairFall && has('irregular-periods')) {
    patterns.push({
      id: 'hair-fall-irregular-periods',
      concern: 'hair-fall',
      doctor: 'a gynaecologist',
      message: `Hair fall together with irregular periods is worth a check with a gynaecologist. ${NOT_A_DIAGNOSIS}`,
    });
  }
  if (has('heavy-periods') && (hairFall || has('tired'))) {
    patterns.push({
      id: 'heavy-periods-tired-or-hair-fall',
      concern: hairFall ? 'hair-fall' : null,
      doctor: 'your doctor for a blood test',
      message: `Heavy periods together with ${hairFall ? 'hair fall' : 'feeling tired most days'} are worth a blood test with your doctor. ${NOT_A_DIAGNOSIS}`,
    });
  }
  if (has('jawline-acne') && (has('irregular-periods') || has('new-facial-hair'))) {
    patterns.push({
      id: 'jaw-acne-hormonal-signs',
      concern: 'acne',
      doctor: 'a gynaecologist',
      message: `Acne along the jawline together with ${has('irregular-periods') ? 'irregular periods' : 'new facial hair'} is worth a check with a gynaecologist. ${NOT_A_DIAGNOSIS}`,
    });
  }
  return patterns;
}

/** Two checks in a row (about 8 weeks) on the same product with no improvement. */
function noImprovementPatterns(progress: ProgressAnswer[]): Pattern[] {
  const stuck = new Set<Concern>();
  for (const productId of new Set(progress.map((p) => p.productId))) {
    const answers = progress.filter((p) => p.productId === productId).sort((a, b) => a.check - b.check);
    const [prev, last] = answers.slice(-2);
    if (
      prev !== undefined &&
      last !== undefined &&
      last.check === prev.check + 1 &&
      prev.answer !== 'better' &&
      last.answer !== 'better'
    ) {
      last.concerns.forEach((c) => stuck.add(c));
    }
  }
  return [...stuck].map((concern) => ({
    id: `no-improvement:${concern}` as const,
    concern,
    doctor: 'a dermatologist',
    message: `About 8 weeks of a product have not helped this concern. It is worth seeing a dermatologist. ${NOT_A_DIAGNOSIS}`,
  }));
}

function missedDosePatterns(medicines: Medicine[], log: DoseLog[], today: string): Pattern[] {
  return medicines
    .filter((m) => missedDoses(m, log, today) >= MISSED_DOSE_LIMIT)
    .map((m) => ({
      id: `missed-doses:${m.id}` as const,
      concern: null,
      doctor: 'your doctor',
      message: `${m.name} ${m.dose} was missed ${missedDoses(m, log, today)} times in the past week. Talk to your doctor before you change how you take it; do not double up doses.`,
    }));
}

/** New Care flags from her data. A pattern already raised (open or dismissed) never fires again. */
export function newCareFlags(input: CareInput, raised: CareFlag[]): CareFlag[] {
  const latest = [...input.checkIns].sort((a, b) => a.on.localeCompare(b.on)).at(-1);
  const raisedIds = new Set(raised.map((f) => f.id));
  return [
    ...checkInPatterns(input.concerns, latest?.signs ?? []),
    ...noImprovementPatterns(input.progress),
    ...missedDosePatterns(input.medicines, input.doseLog, input.today),
  ]
    .filter((p) => !raisedIds.has(p.id))
    .map((p) => ({ ...p, raisedOn: input.today, dismissed: false }));
}
