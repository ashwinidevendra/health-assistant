import { useState } from 'react';
import { productById } from '../domain/catalogue.ts';
import { medicineRunOutDate, runOutDate } from '../domain/reminders.ts';
import { routineOrder, shelfAdvice } from '../domain/shelf.ts';
import type { Medicine, Product } from '../domain/types.ts';
import type { Action, AppState } from '../state.ts';
import { Icon } from './ui.tsx';

function StepRow({ product, n, runOut }: { product: Product; n: number; runOut?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button className="step-row" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="step-no">{n}</span>
        <span>
          <strong>{product.name}</strong>
          {runOut && <small>Runs out about {runOut}</small>}
        </span>
      </button>
      {open && (
        <ul className="tips">
          {product.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
    </li>
  );
}

function MedicineRow({ medicine, state, dispatch }: { medicine: Medicine; state: AppState; dispatch: (a: Action) => void }) {
  const [ordering, setOrdering] = useState(false);
  const [consent, setConsent] = useState(false);
  const [address, setAddress] = useState(state.address);
  const rx = state.prescriptions.find((p) => p.id === medicine.prescriptionId);
  const orderable = Boolean(rx && medicine.sampleId && medicine.priceInr !== undefined);
  const onItsWay = state.orders.some((o) => o.itemId === medicine.id && o.status !== 'delivered');

  return (
    <li className="med">
      <div className="med-head">
        {rx?.imageDataUrl ? <img src={rx.imageDataUrl} alt="Prescription" /> : <Icon name="pill" />}
        <span>
          <strong>
            {medicine.name} {medicine.dose}
          </strong>
          <small>
            {medicine.timesPerDay}x a day · strip runs out about {medicineRunOutDate(medicine)}
          </small>
        </span>
      </div>
      {onItsWay ? (
        <p className="muted">A refill is on its way.</p>
      ) : !orderable ? (
        <p className="muted">{rx ? 'Reorder from your usual chemist.' : 'Add a prescription photo to reorder through the app.'}</p>
      ) : ordering ? (
        <div className="stack">
          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            Send my prescription photo to the chemist so a pharmacist can check it.
          </label>
          <input placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
          <div className="actions">
            <button
              className="primary small"
              disabled={!consent || !address.trim()}
              onClick={() => {
                dispatch({ type: 'orderMedicine', medicineId: medicine.id, address: address.trim(), consent });
                setOrdering(false);
              }}
            >
              Order refill · ₹{medicine.priceInr}
            </button>
            <button className="link" onClick={() => setOrdering(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button className="secondary small" onClick={() => setOrdering(true)}>
          Reorder refill
        </button>
      )}
    </li>
  );
}

export function ShelfTab({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const products = state.shelf.map((s) => productById(s.productId));
  const { morning, night } = routineOrder(products);
  const advice = shelfAdvice(products);
  const runOut = (p: Product) => {
    const item = state.shelf.find((s) => s.productId === p.id);
    return item ? runOutDate(item, p) : undefined;
  };
  const empty = products.length + state.custom.length + state.medicines.length === 0;

  return (
    <>
      <header className="hero">
        <h1>Home</h1>
        <p className="lead">Everything you're tracking: your routine in the right order, supplements and medicines. Tap a step for tips.</p>
      </header>

      {empty && (
        <section className="card">
          <p>Nothing here yet. Ordered products appear once they're delivered.</p>
        </section>
      )}

      {advice.map((a) => (
        <section key={a.message} className={`card ${a.kind === 'clash' ? 'care' : 'tip-card'}`}>
          <p className="eyebrow">{a.kind === 'clash' ? 'Heads up' : 'Something missing'}</p>
          <p>{a.message}</p>
        </section>
      ))}

      {morning.length > 0 && (
        <section className="card">
          <h2>
            <Icon name="sun" size={18} /> Morning
          </h2>
          <ol className="steps">
            {morning.map((p, i) => (
              <StepRow key={p.id} product={p} n={i + 1} runOut={runOut(p)} />
            ))}
          </ol>
        </section>
      )}
      {night.length > 0 && (
        <section className="card">
          <h2>
            <Icon name="moon" size={18} /> Night
          </h2>
          <ol className="steps">
            {night.map((p, i) => (
              <StepRow key={p.id} product={p} n={i + 1} runOut={runOut(p)} />
            ))}
          </ol>
        </section>
      )}

      {state.custom.length > 0 && (
        <section className="card">
          <h2>Also using</h2>
          <ul className="list">
            {state.custom.map((c) => (
              <li key={c.id}>{c.name}</li>
            ))}
          </ul>
        </section>
      )}

      {state.medicines.length > 0 && (
        <section className="card">
          <h2>
            <Icon name="pill" size={18} /> Prescription medicines
          </h2>
          <p className="muted">Take them exactly as your doctor prescribed. We only remind you.</p>
          <ul className="list meds">
            {state.medicines.map((m) => (
              <MedicineRow key={m.id} medicine={m} state={state} dispatch={dispatch} />
            ))}
          </ul>
        </section>
      )}

      <div className="tiles small">
        <button className="tile tile-track" onClick={() => dispatch({ type: 'openFlow', flow: 'track' })}>
          <span className="tile-icon">
            <Icon name="routine" />
          </span>
          <span className="tile-title">Add what I use</span>
        </button>
        <button className="tile tile-start" onClick={() => dispatch({ type: 'openFlow', flow: 'start' })}>
          <span className="tile-icon">
            <Icon name="sprout" />
          </span>
          <span className="tile-title">Start something new</span>
        </button>
      </div>
    </>
  );
}
