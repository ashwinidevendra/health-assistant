import { useState } from 'react';
import { Onboarding } from './components/Onboarding.tsx';
import { CareFlags, Orders, ReminderCard, Routine, SummaryDialog } from './components/Panels.tsx';
import { Shop } from './components/Shop.tsx';
import { PARTNER_CHEMISTS, PRODUCTS, CONCERN_LABELS, productById } from './domain/catalogue.ts';
import { isPaused, recommend } from './domain/recommend.ts';
import { doctorSummary } from './domain/summary.ts';
import { useAppState } from './state.ts';

export function App() {
  const [state, dispatch] = useAppState();
  const [summary, setSummary] = useState<string | null>(null);
  const [retaking, setRetaking] = useState(false);
  const { profile } = state;

  if (!profile || retaking) {
    return (
      <main>
        <Onboarding
          initial={profile}
          onDone={(answers) => {
            dispatch({ type: 'completeQuiz', profile: answers });
            setRetaking(false);
          }}
        />
      </main>
    );
  }

  const reminder = state.reminders.find((r) => r.on === state.today && !r.done) ?? null;
  const shelves = recommend(profile, PRODUCTS, PARTNER_CHEMISTS, state.flags);

  const reorder = (productId: string) => {
    if (isPaused(productById(productId), state.flags)) return;
    const last = state.orders.find((o) => o.productId === productId);
    const chemistId = last?.chemistId ?? shelves.flatMap((s) => s.recommendations).find((r) => r.product.id === productId)?.chemist.id;
    if (chemistId) dispatch({ type: 'placeOrder', productId, chemistId, address: last?.address ?? state.address });
  };

  return (
    <main>
      <header className="card">
        <div className="product-head">
          <h1>Hi {profile.name}</h1>
          <button className="link" onClick={() => setRetaking(true)}>
            Retake quiz
          </button>
        </div>
        <p className="muted">
          Your concerns: {profile.concerns.map((c) => CONCERN_LABELS[c]).join(', ')} · {profile.skinType} skin
        </p>
        <div className="demo">
          <span>Demo clock: {state.today}</span>
          <button className="small" onClick={() => dispatch({ type: 'advanceDays', days: 1 })}>
            +1 day
          </button>
          <button className="small" onClick={() => dispatch({ type: 'advanceDays', days: 7 })}>
            +1 week
          </button>
          <button className="small" onClick={() => dispatch({ type: 'advanceDays', days: 28 })}>
            +4 weeks
          </button>
        </div>
      </header>

      {reminder && (
        <ReminderCard
          reminder={reminder}
          onReorder={() => {
            reorder(reminder.productId);
            dispatch({ type: 'closeReminder', key: reminder.key });
          }}
          onAnswer={(answer) => {
            dispatch({ type: 'answerProgress', productId: reminder.productId, check: reminder.check ?? 1, answer });
            dispatch({ type: 'closeReminder', key: reminder.key });
          }}
          onClose={() => dispatch({ type: 'closeReminder', key: reminder.key })}
        />
      )}

      <CareFlags
        flags={state.flags}
        onSummary={(flag) =>
          setSummary(doctorSummary(flag, profile, state.routine, PRODUCTS, state.progress, state.today))
        }
        onDismiss={(flag) => dispatch({ type: 'dismissFlag', id: flag.id })}
      />

      <Shop
        shelves={shelves}
        savedAddress={state.address}
        onOrder={(req) => dispatch({ type: 'placeOrder', ...req })}
      />

      <Orders
        orders={state.orders}
        customerName={profile.name}
        onAdvance={(orderId) => dispatch({ type: 'advanceOrder', orderId })}
      />

      <Routine routine={state.routine} />

      <footer className="card">
        <p className="muted">
          Your quiz answers, routine and care flags stay on this device. A partner chemist only receives your name,
          address and the items you order.
        </p>
        <button
          className="danger"
          onClick={() => {
            if (window.confirm('Delete all your data from this device?')) dispatch({ type: 'deleteAll' });
          }}
        >
          Delete my data
        </button>
      </footer>

      {summary && <SummaryDialog text={summary} onClose={() => setSummary(null)} />}
    </main>
  );
}
