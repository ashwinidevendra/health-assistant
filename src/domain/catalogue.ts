import type { Concern, PartnerChemist, Product, Sign, SkinType } from './types.ts';

/** Sample data. Over-the-counter products only; medicines live in MEDICINE_SAMPLES. */
export const PRODUCTS: Product[] = [
  {
    id: 'gentle-cleanser',
    name: 'Gentle hydrating cleanser',
    kind: 'skincare',
    concerns: ['dryness', 'dullness'],
    priceInr: 299,
    packSize: 125,
    unit: 'ml',
    dailyUse: 2,
    time: 'both',
    step: 1,
    tips: ['Use lukewarm water; hot water dries skin further.'],
    marginPct: 20,
  },
  {
    id: 'salicylic-cleanser',
    name: 'Salicylic acid 2% face wash',
    kind: 'skincare',
    concerns: ['acne'],
    skinTypes: ['oily', 'combination'],
    priceInr: 349,
    packSize: 100,
    unit: 'ml',
    dailyUse: 2,
    time: 'pm',
    step: 1,
    actives: ['salicylic'],
    tips: ['Use once a day, at night.', 'Skip it on nights you use retinol.'],
    marginPct: 20,
  },
  {
    id: 'vitamin-c-serum',
    name: 'Vitamin C 10% serum',
    kind: 'skincare',
    concerns: ['pigmentation', 'dullness', 'fine-lines'],
    priceInr: 699,
    packSize: 20,
    unit: 'ml',
    dailyUse: 0.4,
    time: 'am',
    step: 2,
    actives: ['vitamin-c'],
    tips: ['Apply in the morning, before sunscreen.', 'Store away from sunlight; it darkens when it degrades.'],
    marginPct: 18,
  },
  {
    id: 'niacinamide-serum',
    name: 'Niacinamide 10% serum',
    kind: 'skincare',
    concerns: ['acne', 'pigmentation'],
    priceInr: 599,
    packSize: 30,
    unit: 'ml',
    dailyUse: 0.5,
    time: 'pm',
    step: 2,
    tips: ['Use 3–4 drops on clean skin, before moisturiser.'],
    marginPct: 18,
  },
  {
    id: 'retinol-serum',
    name: 'Retinol 0.3% night serum',
    kind: 'skincare',
    concerns: ['fine-lines', 'pigmentation', 'acne'],
    priceInr: 849,
    packSize: 30,
    unit: 'ml',
    dailyUse: 0.3,
    time: 'pm',
    step: 2,
    actives: ['retinol'],
    avoidInPregnancy: true,
    tips: [
      'Start 2 nights a week, then build up to every other night.',
      'Use only at night and always wear sunscreen the next day.',
    ],
    marginPct: 20,
  },
  {
    id: 'gel-moisturiser',
    name: 'Oil-free gel moisturiser',
    kind: 'skincare',
    concerns: ['dryness', 'acne'],
    skinTypes: ['oily', 'combination'],
    priceInr: 399,
    packSize: 50,
    unit: 'g',
    dailyUse: 1,
    time: 'both',
    step: 3,
    tips: ['A pea-sized amount is enough for the whole face.'],
    marginPct: 20,
  },
  {
    id: 'ceramide-moisturiser',
    name: 'Ceramide moisturiser',
    kind: 'skincare',
    concerns: ['dryness', 'fine-lines'],
    skinTypes: ['dry', 'sensitive', 'combination'],
    priceInr: 499,
    packSize: 50,
    unit: 'g',
    dailyUse: 1,
    time: 'both',
    step: 3,
    tips: ['Apply on slightly damp skin to lock in moisture.'],
    marginPct: 20,
  },
  {
    id: 'sunscreen-spf50',
    name: 'Sunscreen SPF 50 PA++++',
    kind: 'skincare',
    concerns: ['pigmentation', 'dullness', 'fine-lines'],
    priceInr: 449,
    packSize: 50,
    unit: 'g',
    dailyUse: 1.5,
    time: 'am',
    step: 4,
    reapplyDaily: true,
    tips: ['Use two finger-lengths for face and neck.', 'Reapply every 3 hours when outdoors.'],
    marginPct: 22,
  },
  {
    id: 'hair-serum',
    name: 'Redensyl hair serum',
    kind: 'haircare',
    concerns: ['hair-fall'],
    priceInr: 799,
    packSize: 30,
    unit: 'ml',
    dailyUse: 1,
    time: 'pm',
    step: 5,
    tips: ['Apply to the scalp, not the hair.', 'Give it 8–12 weeks before judging results.'],
    marginPct: 20,
  },
  {
    id: 'mild-shampoo',
    name: 'Mild sulphate-free shampoo',
    kind: 'haircare',
    concerns: ['hair-fall'],
    priceInr: 399,
    packSize: 200,
    unit: 'ml',
    dailyUse: 3,
    time: 'am',
    step: 5,
    tips: ['Wash 2–3 times a week; massage the scalp gently, do not scrub.'],
    marginPct: 18,
  },
  {
    id: 'vitamin-d',
    name: 'Vitamin D3 1,000 IU',
    kind: 'supplement',
    concerns: ['low-energy', 'bone-health', 'hair-fall'],
    priceInr: 320,
    packSize: 60,
    unit: 'tablets',
    dailyUse: 1,
    time: 'am',
    step: 6,
    tips: ['Take with your largest meal of the day.'],
    marginPct: 25,
  },
  {
    id: 'calcium-d3',
    name: 'Calcium 500 mg + D3',
    kind: 'supplement',
    concerns: ['bone-health'],
    priceInr: 280,
    packSize: 60,
    unit: 'tablets',
    dailyUse: 1,
    time: 'pm',
    step: 6,
    tips: ['Take after dinner; keep it 2 hours apart from iron or thyroid tablets.'],
    marginPct: 25,
  },
  {
    id: 'vitamin-b12',
    name: 'Vitamin B12 500 mcg',
    kind: 'supplement',
    concerns: ['low-energy'],
    priceInr: 240,
    packSize: 30,
    unit: 'tablets',
    dailyUse: 1,
    time: 'am',
    step: 6,
    tips: ['Take in the morning; it can disturb sleep at night.'],
    marginPct: 25,
  },
  {
    id: 'biotin',
    name: 'Biotin 5,000 mcg',
    kind: 'supplement',
    concerns: ['hair-fall'],
    priceInr: 450,
    packSize: 60,
    unit: 'tablets',
    dailyUse: 1,
    time: 'am',
    step: 6,
    tips: ['Take one tablet after a meal.', 'Tell your doctor before any blood test: biotin can affect results.'],
    marginPct: 25,
  },
];

export interface MedicineSample {
  id: string;
  name: string;
  dose: string;
  packSize: number;
  priceInr: number;
  usedFor: 'BP' | 'Sugar';
}

/** Sample prescription medicines for the prototype. Sold only against a pharmacist-checked prescription. */
export const MEDICINE_SAMPLES: MedicineSample[] = [
  { id: 'amlodipine-5', name: 'Amlodipine', dose: '5 mg', packSize: 30, priceInr: 45, usedFor: 'BP' },
  { id: 'telmisartan-40', name: 'Telmisartan', dose: '40 mg', packSize: 30, priceInr: 120, usedFor: 'BP' },
  { id: 'metformin-500', name: 'Metformin', dose: '500 mg', packSize: 60, priceInr: 60, usedFor: 'Sugar' },
  { id: 'glimepiride-1', name: 'Glimepiride', dose: '1 mg', packSize: 30, priceInr: 90, usedFor: 'Sugar' },
];

export const MEDICINE_MARGIN_PCT = 10;

const allIds = PRODUCTS.map((p) => p.id);

export const PARTNER_CHEMISTS: PartnerChemist[] = [
  {
    id: 'shree-medicals',
    name: 'Shree Medicals',
    distanceKm: 0.8,
    stock: [
      'salicylic-cleanser',
      'niacinamide-serum',
      'sunscreen-spf50',
      'gel-moisturiser',
      'vitamin-d',
      'calcium-d3',
      'vitamin-b12',
      'biotin',
      ...MEDICINE_SAMPLES.map((m) => m.id),
    ],
  },
  {
    id: 'careplus-chemist',
    name: 'CarePlus Chemist',
    distanceKm: 1.6,
    stock: ['gentle-cleanser', 'vitamin-c-serum', 'retinol-serum', 'ceramide-moisturiser', 'hair-serum', 'mild-shampoo'],
  },
  { id: 'green-cross-pharmacy', name: 'Green Cross Pharmacy', distanceKm: 2.9, stock: allIds },
];

export const CONCERN_LABELS: Record<Concern, string> = {
  acne: 'Acne & breakouts',
  pigmentation: 'Dark spots',
  dryness: 'Dry skin',
  dullness: 'Dull skin',
  'fine-lines': 'Fine lines',
  'hair-fall': 'Hair fall',
  'low-energy': 'Low energy',
  'bone-health': 'Bone & joint health',
};

export const SKIN_CONCERNS: Concern[] = ['acne', 'pigmentation', 'dryness', 'dullness', 'fine-lines', 'hair-fall'];
export const SUPPLEMENT_GOALS: Concern[] = ['low-energy', 'bone-health', 'hair-fall'];

export const SKIN_TYPE_LABELS: Record<SkinType, string> = {
  oily: 'Oily',
  dry: 'Dry',
  combination: 'Combination',
  sensitive: 'Sensitive',
};

export const SIGN_LABELS: Record<Sign, string> = {
  'irregular-periods': 'Irregular periods',
  'heavy-periods': 'Heavy periods',
  tired: 'Tired most days',
  'hair-fall': 'More hair fall',
  'new-facial-hair': 'New facial hair',
  'jawline-acne': 'Acne along the jawline',
};

export function productById(id: string): Product {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) throw new Error(`Unknown product ${id}`);
  return product;
}

export function chemistById(id: string): PartnerChemist {
  const chemist = PARTNER_CHEMISTS.find((c) => c.id === id);
  if (!chemist) throw new Error(`Unknown chemist ${id}`);
  return chemist;
}

export function nearestChemistWith(itemId: string): PartnerChemist | undefined {
  return [...PARTNER_CHEMISTS].sort((a, b) => a.distanceKm - b.distanceKm).find((c) => c.stock.includes(itemId));
}
