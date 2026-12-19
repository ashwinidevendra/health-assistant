import type { CareFlag, CarePatternId, Concern, Profile, ProgressAnswer } from './types.ts';

const NOT_A_DIAGNOSIS = 'This is not a diagnosis; a doctor can tell you what is going on.';

interface Pattern {
  id: CarePatternId;
  concern: Concern | null;
  doctor: string;
  message: string;
}

function quizPatterns(profile: Profile): Pattern[] {
  const hairFall = profile.concerns.includes('hair-fall');
  const patterns: Pattern[] = [];

  if (hairFall && profile.irregularPeriods) {
    patterns.push({
      id: 'hair-fall-irregular-periods',
      concern: 'hair-fall',
      doctor: 'a gynaecologist',
      message: `Hair fall together with irregular periods is worth a check with a gynaecologist. ${NOT_A_DIAGNOSIS}`,
    });
  }
  if (profile.heavyPeriods && (hairFall || profile.tiredOften)) {
    patterns.push({
      id: 'heavy-periods-tired-or-hair-fall',
      concern: hairFall ? 'hair-fall' : null,
      doctor: 'your doctor for a blood test',
      message: `Heavy periods together with ${hairFall ? 'hair fall' : 'feeling tired often'} are worth a blood test with your doctor. ${NOT_A_DIAGNOSIS}`,
    });
  }
  if (profile.acneOnJaw && (profile.irregularPeriods || profile.newFacialHair)) {
    patterns.push({
      id: 'jaw-acne-hormonal-signs',
      concern: profile.concerns.includes('acne') ? 'acne' : null,
      doctor: 'a gynaecologist',
      message: `Acne along the jawline together with ${profile.irregularPeriods ? 'irregular periods' : 'new facial hair'} is worth a check with a gynaecologist. ${NOT_A_DIAGNOSIS}`,
    });
  }
  return patterns;
}

/** Two checks in a row (about 8 weeks) on the same product with no improvement. */
function noImprovementPatterns(progress: ProgressAnswer[]): Pattern[] {
  const stuckConcerns = new Set<Concern>();
  for (const productId of new Set(progress.map((p) => p.productId))) {
    const answers = progress.filter((p) => p.productId === productId).sort((a, b) => a.check - b.check);
    const [prev, last] = answers.slice(-2);
    const stuck =
      prev !== undefined &&
      last !== undefined &&
      last.check === prev.check + 1 &&
      prev.answer !== 'better' &&
      last.answer !== 'better';
    if (stuck) last.concerns.forEach((c) => stuckConcerns.add(c));
  }
  return [...stuckConcerns].map((concern) => ({
    id: `no-improvement:${concern}` as const,
    concern,
    doctor: 'a dermatologist',
    message: `About 8 weeks of a product have not helped this concern. It is worth seeing a dermatologist. ${NOT_A_DIAGNOSIS}`,
  }));
}

/** New Care flags for her answers. A pattern already raised (open or dismissed) never fires again. */
export function newCareFlags(
  profile: Profile,
  progress: ProgressAnswer[],
  raised: CareFlag[],
  today: string,
): CareFlag[] {
  const raisedIds = new Set(raised.map((f) => f.id));
  return [...quizPatterns(profile), ...noImprovementPatterns(progress)]
    .filter((p) => !raisedIds.has(p.id))
    .map((p) => ({ ...p, raisedOn: today, dismissed: false }));
}
