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

function noImprovementPatterns(progress: ProgressAnswer[]): Pattern[] {
  const concerns = [...new Set(progress.map((p) => p.concern))];
  return concerns.flatMap((concern): Pattern[] => {
    const answers = progress.filter((p) => p.concern === concern).sort((a, b) => a.on.localeCompare(b.on));
    const lastTwo = answers.slice(-2);
    const stuck = lastTwo.length === 2 && lastTwo.every((a) => a.answer !== 'better');
    if (!stuck) return [];
    return [
      {
        id: `no-improvement:${concern}`,
        concern,
        doctor: 'a dermatologist',
        message: `About 8 weeks of products have not helped this concern. It is worth seeing a dermatologist. ${NOT_A_DIAGNOSIS}`,
      },
    ];
  });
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
