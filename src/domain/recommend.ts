import { nearestChemistWith } from './catalogue.ts';
import type { CareFlag, Concern, PartnerChemist, Product, SkinType } from './types.ts';

export interface Recommendation {
  product: Product;
  /** Nearest Partner chemist with it in stock. */
  chemist: PartnerChemist;
}

export interface ConcernShelf {
  concern: Concern;
  recommendations: Recommendation[];
  /** Set while an open Care flag covers this concern; the Shop shows this instead. */
  pausedReason?: string;
}

export const SUPPLEMENT_NOTE = 'General nutrition only. Check with your doctor before starting a supplement.';

/**
 * True while an open Care flag covers one of the product's concerns, or while an open flag
 * with no concern (such as the blood-test flag) is up and the product is a supplement.
 */
export function isPaused(product: Product, flags: CareFlag[]): boolean {
  return flags.some(
    (f) =>
      !f.dismissed &&
      (f.concern === null ? product.kind === 'supplement' : product.concerns.includes(f.concern)),
  );
}

export function withChemist(product: Product): Recommendation | null {
  const chemist = nearestChemistWith(product.id);
  return chemist ? { product, chemist } : null;
}

/** The Shop: products for each concern, paused for concerns with an open Care flag. */
export function recommend(
  concerns: Concern[],
  skinType: SkinType | undefined,
  products: Product[],
  flags: CareFlag[],
): ConcernShelf[] {
  return concerns.map((concern) => {
    const openFlag = flags.find((f) => !f.dismissed && f.concern === concern);
    if (openFlag) {
      return {
        concern,
        recommendations: [],
        pausedReason: `Paused while your doctor check is open: see ${openFlag.doctor} first. Dismiss the flag to see products again.`,
      };
    }
    const recommendations = products
      .filter((p) => p.concerns.includes(concern))
      .filter((p) => !isPaused(p, flags))
      .filter((p) => !skinType || !p.skinTypes || p.kind !== 'skincare' || p.skinTypes.includes(skinType))
      .flatMap((p) => withChemist(p) ?? []);
    return { concern, recommendations };
  });
}
