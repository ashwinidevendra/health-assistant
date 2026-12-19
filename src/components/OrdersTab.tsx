import { useState } from 'react';
import { chemistById } from '../domain/catalogue.ts';
import { STATUS_LABELS, STATUS_STEPS, chemistPayload } from '../domain/orders.ts';
import type { Order } from '../domain/types.ts';
import type { Action, AppState } from '../state.ts';

function OrderCard({ order, name, dispatch }: { order: Order; name: string; dispatch: (a: Action) => void }) {
  const [showShared, setShowShared] = useState(false);
  const at = STATUS_STEPS.indexOf(order.status);
  return (
    <li className="card order">
      <div className="product-head">
        <strong>{order.itemName}</strong>
        <span className="price">₹{order.priceInr}</span>
      </div>
      <small className="muted">
        {order.id} · {chemistById(order.chemistId).name} · placed {order.placedOn}
        {order.prescriptionShared ? ' · prescription checked by pharmacist' : ''}
      </small>
      <ol className="tracker">
        {STATUS_STEPS.map((s, i) => (
          <li key={s} className={i <= at ? 'on' : ''}>
            {STATUS_LABELS[s]}
          </li>
        ))}
      </ol>
      <div className="actions">
        {order.status !== 'delivered' && (
          <button className="secondary small" onClick={() => dispatch({ type: 'advanceOrder', orderId: order.id })}>
            Simulate next step
          </button>
        )}
        <button className="link" onClick={() => setShowShared(!showShared)}>
          {showShared ? 'Hide' : 'What the chemist sees'}
        </button>
      </div>
      {showShared && <pre>{JSON.stringify(chemistPayload(order, name), null, 2)}</pre>}
      <small className="muted">Prototype: app margin ₹{order.marginInr}</small>
    </li>
  );
}

export function OrdersTab({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  return (
    <>
      <header className="hero">
        <h1>Orders</h1>
        <p className="lead">Your health details stay on this phone. Chemists only see what they need to deliver.</p>
      </header>
      {state.orders.length === 0 ? (
        <section className="card">
          <p>No orders yet. Order from the Shop or your starter routine.</p>
        </section>
      ) : (
        <ul className="orders">
          {state.orders.map((o) => (
            <OrderCard key={o.id} order={o} name={state.profile?.name ?? ''} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </>
  );
}
