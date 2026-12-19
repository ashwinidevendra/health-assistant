import { PRODUCTS } from './catalogue.ts';
import type { Concern, Goal, Product, SkinType } from './types.ts';

export interface StarterInput {
  age: number;
  goals: Goal[];
  issues: Concern[];
  skinType?: SkinType;
  pregnantOrTrying?: boolean;
}

export type AgeBand = 'under-25' | '25-34' | '35-plus';

export function ageBand(age: number): AgeBand {
  if (age < 25) return 'under-25';
  if (age < 35) return '25-34';
  return '35-plus';
}

function moisturiserFor(skinType: SkinType | undefined): string {
  return skinType === 'oily' || skinType === 'combination' ? 'gel-moisturiser' : 'ceramide-moisturiser';
}

function baseSkincare(input: StarterInput): string[] {
  const band = ageBand(input.age);
  const moisturiser = moisturiserFor(input.skinType);
  const acne = input.issues.includes('acne');
  if (band === 'under-25') {
    return [acne ? 'salicylic-cleanser' : 'gentle-cleanser', moisturiser, 'sunscreen-spf50'];
  }
  if (band === '25-34') {
    return [acne ? 'salicylic-cleanser' : 'gentle-cleanser', 'vitamin-c-serum', 'niacinamide-serum', moisturiser, 'sunscreen-spf50'];
  }
  return ['salicylic-cleanser', 'retinol-serum', 'vitamin-c-serum', 'sunscreen-spf50', moisturiser];
}

function baseSupplements(input: StarterInput): string[] {
  const band = ageBand(input.age);
  if (band === '35-plus') return ['vitamin-d', 'calcium-d3'];
  if (band === '25-34') return ['vitamin-d'];
  return [];
}

function suits(product: Product, input: StarterInput): boolean {
  if (input.pregnantOrTrying && product.avoidInPregnancy) return false;
  if (product.kind === 'skincare' && product.skinTypes && input.skinType) {
    return product.skinTypes.includes(input.skinType);
  }
  return true;
}

/**
 * A starter routine for her age and issues, as product ids in routine order.
 * Example bands: under 25 basics; 25–34 adds vitamin C and niacinamide; 35+ salicylic acid,
 * retinol, vitamin C, sunscreen and moisturiser. Retinol is left out when pregnant or trying.
 */
export function starterRoutine(input: StarterInput): string[] {
  const ids = new Set<string>();
  if (input.goals.includes('skincare')) {
    baseSkincare(input).forEach((id) => ids.add(id));
    for (const issue of input.issues) {
      const extra = PRODUCTS.find(
        (p) => p.kind !== 'supplement' && p.concerns.includes(issue) && suits(p, input) && !ids.has(p.id),
      );
      const covered = [...ids].some((id) => PRODUCTS.find((p) => p.id === id)?.concerns.includes(issue));
      if (extra && !covered) ids.add(extra.id);
    }
  }
  if (input.goals.includes('supplements')) {
    baseSupplements(input).forEach((id) => ids.add(id));
    for (const issue of input.issues) {
      const extra = PRODUCTS.find((p) => p.kind === 'supplement' && p.concerns.includes(issue) && !ids.has(p.id));
      const covered = [...ids].some((id) => {
        const p = PRODUCTS.find((x) => x.id === id);
        return p?.kind === 'supplement' && p.concerns.includes(issue);
      });
      if (extra && !covered) ids.add(extra.id);
    }
  }
  return PRODUCTS.filter((p) => ids.has(p.id) && suits(p, input))
    .sort((a, b) => a.step - b.step)
    .map((p) => p.id);
}
