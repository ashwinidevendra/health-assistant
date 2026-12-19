import type { CSSProperties, ReactElement } from 'react';
import type { Product } from '../domain/types.ts';

/** A drawn packshot by packaging type. Illustrations only: no real brand images. */
export function ProductImage({ product, size = 72 }: { product: Product; size?: number }) {
  const c = product.color;
  const shapes: Record<Product['form'], ReactElement> = {
    dropper: (
      <>
        <rect x="27" y="8" width="10" height="12" rx="3" fill="#3b2b3f" />
        <rect x="24" y="19" width="16" height="6" rx="2" fill="#5a4a5e" />
        <rect x="18" y="24" width="28" height="34" rx="7" fill={c} />
        <rect x="22" y="34" width="20" height="14" rx="3" fill="#fff" opacity="0.85" />
      </>
    ),
    tube: (
      <>
        <path d="M20 10h24l-3 38H23z" fill={c} />
        <rect x="24" y="48" width="16" height="10" rx="2" fill="#3b2b3f" />
        <rect x="24" y="18" width="16" height="16" rx="3" fill="#fff" opacity="0.85" />
      </>
    ),
    jar: (
      <>
        <rect x="14" y="20" width="36" height="10" rx="4" fill="#3b2b3f" />
        <rect x="12" y="29" width="40" height="27" rx="8" fill={c} />
        <rect x="20" y="36" width="24" height="12" rx="3" fill="#fff" opacity="0.85" />
      </>
    ),
    pump: (
      <>
        <rect x="30" y="6" width="4" height="10" fill="#3b2b3f" />
        <rect x="24" y="6" width="14" height="4" rx="2" fill="#3b2b3f" />
        <rect x="26" y="15" width="12" height="7" rx="2" fill="#5a4a5e" />
        <rect x="18" y="21" width="28" height="37" rx="8" fill={c} />
        <rect x="22" y="31" width="20" height="16" rx="3" fill="#fff" opacity="0.85" />
      </>
    ),
    pills: (
      <>
        <rect x="19" y="12" width="26" height="9" rx="3" fill="#3b2b3f" />
        <rect x="16" y="20" width="32" height="38" rx="8" fill={c} />
        <rect x="20" y="30" width="24" height="16" rx="3" fill="#fff" opacity="0.85" />
        <ellipse cx="32" cy="38" rx="6" ry="3" fill={c} />
      </>
    ),
  };
  return (
    <svg className="packshot" width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={product.name}>
      <rect width="64" height="64" rx="16" fill={c} opacity="0.18" />
      {shapes[product.form]}
    </svg>
  );
}

export function Rating({ product }: { product: Product }) {
  const count = product.ratingCount >= 1000 ? `${(product.ratingCount / 1000).toFixed(1)}k` : String(product.ratingCount);
  return (
    <span className="rating" aria-label={`Rated ${product.rating} out of 5 by ${product.ratingCount} people`}>
      <span className="stars" style={{ '--pct': `${(product.rating / 5) * 100}%` } as CSSProperties}>
        ★★★★★
      </span>
      <strong>{product.rating.toFixed(1)}</strong> ({count})
    </span>
  );
}

export const TOP_RATED = 4.5;
