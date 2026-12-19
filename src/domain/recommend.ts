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
      .filter((p) => !p.skinTypes || p.kind !== 'skincare' || p.skinTypes.includes(profile.skinType))
      .flatMap((product) => {
        const chemist = byDistance.find((c) => c.stock.includes(product.id));
        return chemist ? [{ product, chemist }] : [];
      });

    return { concern, recommendations };
  });
}
