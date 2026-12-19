import { useState } from 'react';
import { CONCERN_LABELS } from '../domain/catalogue.ts';
import { SUPPLEMENT_NOTE, type ConcernShelf, type Recommendation } from '../domain/recommend.ts';

interface OrderRequest {
  productId: string;
  chemistId: string;
  address: string;
}

function ProductCard({
  rec,
  savedAddress,
  onOrder,
}: {
  rec: Recommendation;
  savedAddress: string;
  onOrder: (r: OrderRequest) => void;
}) {
  const [ordering, setOrdering] = useState(false);
  const [address, setAddress] = useState(savedAddress);
  const { product, chemist } = rec;

  return (
    <li className="product">
      <div className="product-head">
        <strong>{product.name}</strong>
        <span>₹{product.priceInr}</span>
      </div>
      <p className="muted">
        {product.packSize} {product.unit} · In stock at {chemist.name}, {chemist.distanceKm} km away
      </p>
      <ul className="tips">
        {product.tips.map((t) => (
          <li key={t}>Tip: {t}</li>
        ))}
      </ul>
      {product.kind === 'supplement' && <p className="note">{SUPPLEMENT_NOTE}</p>}
      {ordering ? (
        <form
          className="order-form"
          onSubmit={(e) => {
            e.preventDefault();
            onOrder({ productId: product.id, chemistId: chemist.id, address: address.trim() });
            setOrdering(false);
          }}
        >
          <input
            required
            placeholder="Delivery address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <button type="submit" disabled={!address.trim()}>
            Confirm order
          </button>
          <button type="button" className="link" onClick={() => setOrdering(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <button onClick={() => setOrdering(true)}>Order for home delivery</button>
      )}
    </li>
  );
}

export function Shop({
  shelves,
  savedAddress,
  onOrder,
}: {
  shelves: ConcernShelf[];
  savedAddress: string;
  onOrder: (r: OrderRequest) => void;
}) {
  return (
    <section className="card">
      <h2>Shop</h2>
      {shelves.map((shelf) => (
        <div key={shelf.concern} className="shelf">
          <h3>{CONCERN_LABELS[shelf.concern]}</h3>
          {shelf.pausedReason ? (
            <p className="note">{shelf.pausedReason}</p>
          ) : shelf.recommendations.length === 0 ? (
            <p className="muted">Nothing in stock nearby for your skin type yet.</p>
          ) : (
            <ul className="products">
              {shelf.recommendations.map((rec) => (
                <ProductCard key={rec.product.id} rec={rec} savedAddress={savedAddress} onOrder={onOrder} />
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
}
