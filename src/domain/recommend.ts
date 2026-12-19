import type { CareFlag, Concern, PartnerChemist, Product, Profile } from './types.ts';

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

export const SUPPLEMENT_NOTE = 'General nutrition only. Check with your doctor before starting a supplement.';

/** The Shop: products for each of her concerns, paused for concerns with an open Care flag. */
export function recommend(
  profile: Profile,
  products: Product[],
  chemists: PartnerChemist[],
  flags: CareFlag[],
): ConcernShelf[] {
  const byDistance = [...chemists].sort((a, b) => a.distanceKm - b.distanceKm);

  return profile.concerns.map((concern) => {
    const openFlag = flags.find((f) => !f.dismissed && f.concern === concern);
    if (openFlag) {
      return {
        concern,
        recommendations: [],
        pausedReason: `Paused while your Care flag is open: see ${openFlag.doctor} first. Dismiss the flag to see products again.`,
      };
    }

    const recommendations = products
      .filter((p) => p.concerns.includes(concern))
      .filter((p) => !isPaused(p, flags))
      .filter((p) => !p.skinTypes || p.kind !== 'skincare' || p.skinTypes.includes(profile.skinType))
      .flatMap((product) => {
        const chemist = byDistance.find((c) => c.stock.includes(product.id));
        return chemist ? [{ product, chemist }] : [];
      });

    return { concern, recommendations };
  });
}
