import { daysBetween } from './dates.ts';
import { ageBand } from './starter.ts';
import type { Concern, Medicine, Product, SkinType } from './types.ts';

export type TipCategory = 'skincare' | 'supplements';

export interface PersonalTip {
  category: TipCategory;
  text: string;
  /** Why she sees it, such as "For oily skin". */
  why: string;
}

export interface TipInput {
  age: number;
  skinType?: SkinType;
  issues: Concern[];
  pregnantOrTrying?: boolean;
  shelf: Product[];
  medicines: Medicine[];
}

const SKIN_TYPE_TIPS: Record<SkinType, string> = {
  oily: 'Choose gel or water-based moisturisers; skipping moisturiser can make skin oilier.',
  dry: 'Apply moisturiser within a minute of washing, while skin is still damp.',
  combination: 'Use a lighter layer on your forehead and nose, a richer one on your cheeks.',
  sensitive: 'Patch-test anything new on your inner arm for 2 days before using it on your face.',
};

const ISSUE_TIPS: Partial<Record<Concern, string>> = {
  acne: "Don't pick or squeeze spots; it can leave dark marks that last months.",
  pigmentation: 'Dark spots fade only with daily sunscreen, even indoors near a window.',
  dryness: 'Short, lukewarm showers help: hot water strips your skin of its own oils.',
  dullness: 'A gentle exfoliant once or twice a week brightens better than daily scrubbing.',
  'fine-lines': 'Sleep on your back or use a silk pillowcase to reduce creases.',
  'hair-fall': 'Be gentle with wet hair: it breaks most easily. Use a wide-tooth comb.',
  'low-energy': 'Low energy has many causes; if it lasts more than a few weeks, ask your doctor for a blood test.',
  'bone-health': '20 minutes of brisk walking most days helps your bones as much as any supplement.',
};

const BAND_TIPS = {
  'under-25': 'Keep it simple: cleanser, moisturiser and sunscreen do most of the work at your age.',
  '25-34': 'Your late 20s are a good time to add vitamin C in the mornings for brightness.',
  '35-plus': 'Skin renews more slowly after 35; retinol at night and sunscreen by day help most.',
} as const;

/** Tips that fit her: skin type, age, issues, what is on her shelf and her medicines. */
export function personalTips(input: TipInput): PersonalTip[] {
  const tips: PersonalTip[] = [];
  const onShelf = (id: string) => input.shelf.some((p) => p.id === id);
  const skincare = input.shelf.some((p) => p.kind !== 'supplement') || input.skinType !== undefined;
  const supplements = input.shelf.filter((p) => p.kind === 'supplement');

  if (input.skinType) {
    tips.push({ category: 'skincare', text: SKIN_TYPE_TIPS[input.skinType], why: `For ${input.skinType} skin` });
  }
  if (skincare) {
    tips.push({ category: 'skincare', text: BAND_TIPS[ageBand(input.age)], why: `For your age` });
  }
  for (const issue of input.issues) {
    const text = ISSUE_TIPS[issue];
    if (text) {
      const category: TipCategory = issue === 'low-energy' || issue === 'bone-health' ? 'supplements' : 'skincare';
      tips.push({ category, text, why: 'For your goal' });
    }
  }
  if (onShelf('retinol-serum')) {
    tips.push({ category: 'skincare', text: 'On retinol nights, skip scrubs and acids; your skin needs a rest.', why: 'You use retinol' });
  }
  if (onShelf('sunscreen-spf50')) {
    tips.push({ category: 'skincare', text: 'Sunscreen goes on last in the morning, after moisturiser, 15 minutes before you step out.', why: 'You use sunscreen' });
  } else if (skincare) {
    tips.push({ category: 'skincare', text: 'Indian sun is strong all year: SPF 50 is the one step worth never skipping.', why: 'Not in your routine yet' });
  }
  if (input.pregnantOrTrying) {
    tips.push({ category: 'skincare', text: 'While pregnant or trying, avoid retinol and check every new product with your doctor.', why: 'Pregnant or trying' });
  }

  if (onShelf('vitamin-d')) {
    tips.push({ category: 'supplements', text: 'Vitamin D is absorbed best with a meal that has some fat, like dal with ghee.', why: 'You take vitamin D' });
  }
  if (onShelf('calcium-d3')) {
    tips.push({ category: 'supplements', text: 'Keep calcium 2 hours apart from iron or thyroid tablets so both work.', why: 'You take calcium' });
  }
  if (onShelf('biotin')) {
    tips.push({ category: 'supplements', text: 'Biotin can upset thyroid and heart blood tests. Tell the lab and your doctor before any test; they may ask you to pause it.', why: 'You take biotin' });
  }
  if (supplements.length >= 3) {
    tips.push({ category: 'supplements', text: 'More supplements is not always better. Review your list with your doctor once a year.', why: `You take ${supplements.length} supplements` });
  }
  if (input.medicines.length > 0) {
    tips.push({ category: 'supplements', text: 'Take BP and sugar tablets at the same time every day; tell your doctor about every supplement you add.', why: 'You take prescription medicines' });
  }
  if (input.medicines.some((m) => /metformin/i.test(m.name))) {
    tips.push({ category: 'supplements', text: 'Long-term metformin can lower vitamin B12. Ask your doctor whether to check it.', why: 'You take metformin' });
  }
  if (tips.every((t) => t.category !== 'supplements') && ageBand(input.age) === '35-plus') {
    tips.push({ category: 'supplements', text: 'After 35, ask your doctor about checking vitamin D and calcium levels once a year.', why: 'For your age' });
  }
  return tips;
}

/** One tip per day, changing daily, from her list. */
export function tipOfTheDay(tips: PersonalTip[], today: string): PersonalTip | undefined {
  if (tips.length === 0) return undefined;
  const day = daysBetween('2026-01-01', today);
  return tips[((day % tips.length) + tips.length) % tips.length];
}
