import type { Concern, PartnerChemist, Product } from './types.ts';

/** Synthetic, over-the-counter only. No prescription products. */
export const PRODUCTS: Product[] = [
  {
    id: 'niacinamide-serum',
    name: 'Niacinamide 10% serum',
    kind: 'skincare',
    concerns: ['acne', 'pigmentation'],
    skinTypes: ['oily', 'combination'],
    priceInr: 599,
    packSize: 30,
    unit: 'ml',
    dailyUse: 0.5,
    tips: [
      'Use 3–4 drops on clean skin, before moisturiser.',
      'Do not layer with vitamin C in the same routine; use one in the morning and the other at night.',
    ],
    marginPct: 18,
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
    tips: ['Use once a day, at night.', 'Skip it on days you use a retinol product.'],
    marginPct: 20,
  },
  {
    id: 'vitamin-c-serum',
    name: 'Vitamin C 10% serum',
    kind: 'skincare',
    concerns: ['pigmentation', 'dullness'],
    priceInr: 699,
    packSize: 20,
    unit: 'ml',
    dailyUse: 0.4,
    tips: ['Apply in the morning, before sunscreen.', 'Store away from sunlight; it darkens when it degrades.'],
    marginPct: 18,
  },
  {
    id: 'sunscreen-spf50',
    name: 'Sunscreen SPF 50 PA++++',
    kind: 'skincare',
    concerns: ['pigmentation', 'dullness'],
    priceInr: 449,
    packSize: 50,
    unit: 'g',
    dailyUse: 1.5,
    reapplyDaily: true,
    tips: ['Use two finger-lengths for face and neck.', 'Reapply every 3 hours when outdoors.'],
    marginPct: 22,
  },
  {
    id: 'ceramide-moisturiser',
    name: 'Ceramide moisturiser',
    kind: 'skincare',
    concerns: ['dryness'],
    skinTypes: ['dry', 'sensitive', 'combination'],
    priceInr: 499,
    packSize: 50,
    unit: 'g',
    dailyUse: 1,
    tips: ['Apply on slightly damp skin to lock in moisture.'],
    marginPct: 20,
  },
  {
    id: 'gentle-cleanser',
    name: 'Gentle hydrating cleanser',
    kind: 'skincare',
    concerns: ['dryness', 'dullness'],
    priceInr: 299,
    packSize: 125,
    unit: 'ml',
    dailyUse: 2,
    tips: ['Use lukewarm water; hot water dries skin further.'],
    marginPct: 20,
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
    tips: ['Apply to the scalp, not the hair, on a dry scalp.', 'Give it 8–12 weeks before judging results.'],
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
    tips: ['Wash 2–3 times a week; massage the scalp gently, do not scrub.'],
    marginPct: 18,
  },
  {
    id: 'biotin',
    name: 'Biotin 10,000 mcg',
    kind: 'supplement',
    concerns: ['hair-fall'],
    priceInr: 450,
    packSize: 60,
    unit: 'tablets',
    dailyUse: 1,
    tips: ['Take one tablet after a meal.'],
    marginPct: 25,
  },
  {
    id: 'vitamin-d',
    name: 'Vitamin D3 1,000 IU',
    kind: 'supplement',
    concerns: ['dullness', 'hair-fall'],
    priceInr: 320,
    packSize: 60,
    unit: 'tablets',
    dailyUse: 1,
    tips: ['Take with your largest meal of the day.'],
    marginPct: 25,
  },
];

export const PARTNER_CHEMISTS: PartnerChemist[] = [
  {
    id: 'shree-medicals',
    name: 'Shree Medicals',
    distanceKm: 0.8,
    stock: ['niacinamide-serum', 'salicylic-cleanser', 'sunscreen-spf50', 'biotin', 'vitamin-d', 'mild-shampoo'],
  },
  {
    id: 'careplus-chemist',
    name: 'CarePlus Chemist',
    distanceKm: 1.6,
    stock: ['vitamin-c-serum', 'ceramide-moisturiser', 'gentle-cleanser', 'hair-serum', 'sunscreen-spf50', 'biotin'],
  },
  {
    id: 'green-cross-pharmacy',
    name: 'Green Cross Pharmacy',
    distanceKm: 2.9,
    stock: PRODUCTS.map((p) => p.id),
  },
];

export const CONCERN_LABELS: Record<Concern, string> = {
  'hair-fall': 'Hair fall',
  acne: 'Acne',
  pigmentation: 'Pigmentation',
  dryness: 'Dry skin',
  dullness: 'Dull skin',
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
