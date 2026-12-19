import { useState } from 'react';
import { CONCERN_LABELS, PRODUCTS, productById } from '../domain/catalogue.ts';
import { SUPPLEMENT_NOTE, isPaused, recommend, withChemist, type Recommendation } from '../domain/recommend.ts';
import { starterRoutine } from '../domain/starter.ts';
import { careConcerns, type Action, type AppState } from '../state.ts';
import { ProductImage, Rating, TOP_RATED } from './ProductImage.tsx';

const byRating = (a: Recommendation, b: Recommendation) => b.product.rating - a.product.rating;

function ProductCard({ rec, state, dispatch }: { rec: Recommendation; state: AppState; dispatch: (a: Action) => void }) {
  const [ordering, setOrdering] = useState(false);
  const [address, setAddress] = useState(state.address);
  const { product, chemist } = rec;
  const owned = state.shelf.some((s) => s.productId === product.id);

  return (
    <li className="product">
      <ProductImage product={product} />
      <div className="product-body">
      {product.rating >= TOP_RATED && <span className="top-rated">Top rated</span>}
      <div className="product-head">
        <strong>{product.name}</strong>
        <span className="price">₹{product.priceInr}</span>
      </div>
      <Rating product={product} />
      <small className="muted">
        {product.packSize} {product.unit} · {chemist.name}, {chemist.distanceKm} km
        {owned ? ' · you use this' : ''}
      </small>
      <small className="tip">{product.tips[0]}</small>
      {product.kind === 'supplement' && <small className="note">{SUPPLEMENT_NOTE}</small>}
      {ordering ? (
        <form
          className="inline-add"
          onSubmit={(e) => {
            e.preventDefault();
            dispatch({ type: 'placeOrder', productId: product.id, address: address.trim() });
            setOrdering(false);
          }}
        >
          <input required placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
          <button className="primary small" disabled={!address.trim()}>
            Confirm
          </button>
        </form>
      ) : (
        <button className="secondary small" onClick={() => setOrdering(true)}>
          Order for home delivery
        </button>
      )}
      </div>
    </li>
  );
}

export function ShopTab({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const profile = state.profile;
  if (!profile) return null;
  const concerns = careConcerns(state);
  const shelves = recommend(concerns, profile.skinType, PRODUCTS, state.flags);
  const suggested = starterRoutine({
    age: profile.age,
    goals: profile.goals.length ? profile.goals : ['skincare'],
    issues: profile.issues,
    skinType: profile.skinType,
    pregnantOrTrying: profile.pregnantOrTrying,
  })
    .map(productById)
    .filter((p) => !state.shelf.some((s) => s.productId === p.id) && !isPaused(p, state.flags))
    .flatMap((p) => withChemist(p) ?? []);

  const shown = new Set(suggested.map((r) => r.product.id));
  const topRated = PRODUCTS.filter(
    (p) =>
      p.rating >= TOP_RATED &&
      !shown.has(p.id) &&
      !isPaused(p, state.flags) &&
      !(profile.pregnantOrTrying && p.avoidInPregnancy) &&
      (!profile.skinType || !p.skinTypes || p.skinTypes.includes(profile.skinType)),
  )
    .flatMap((p) => withChemist(p) ?? [])
    .sort(byRating)
    .slice(0, 4);

  return (
    <>
      <header className="hero">
        <h1>Shop</h1>
        <p className="lead">Delivered to your home from a chemist near you.</p>
        <p className="fine left">Ratings and pictures are sample data for this prototype.</p>
      </header>

      {suggested.length > 0 && (
        <section className="card">
          <h2>Suggested for you</h2>
          <ul className="products">
            {suggested.map((rec) => (
              <ProductCard key={rec.product.id} rec={rec} state={state} dispatch={dispatch} />
            ))}
          </ul>
        </section>
      )}

      {topRated.length > 0 && (
        <section className="card">
          <h2>Top rated near you</h2>
          <ul className="products">
            {topRated.map((rec) => (
              <ProductCard key={rec.product.id} rec={rec} state={state} dispatch={dispatch} />
            ))}
          </ul>
        </section>
      )}

      {shelves.map((shelf) => (
        <section key={shelf.concern} className="card">
          <h2>{CONCERN_LABELS[shelf.concern]}</h2>
          {shelf.pausedReason ? (
            <p className="note">{shelf.pausedReason}</p>
          ) : shelf.recommendations.length === 0 ? (
            <p className="muted">Nothing in stock nearby right now.</p>
          ) : (
            <ul className="products">
              {[...shelf.recommendations].sort(byRating).map((rec) => (
                <ProductCard key={rec.product.id} rec={rec} state={state} dispatch={dispatch} />
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  );
}
