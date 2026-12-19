import { useState } from 'react';
import { chemistById, productById } from '../domain/catalogue.ts';
import { STATUS_LABELS, chemistPayload } from '../domain/orders.ts';
import { runOutDate } from '../domain/reminders.ts';
import type { CareFlag, Order, Progress, Reminder, RoutineItem } from '../domain/types.ts';

export function ReminderCard({
  reminder,
  onReorder,
  onAnswer,
  onClose,
}: {
  reminder: Reminder;
  onReorder: () => void;
  onAnswer: (a: Progress) => void;
  onClose: () => void;
}) {
  return (
    <section className="card reminder">
      <h2>Today's reminder</h2>
      <p>{reminder.message}</p>
      <div className="actions">
        {reminder.kind === 'refill' && <button onClick={onReorder}>Reorder in one tap</button>}
        {reminder.kind === 'progress' &&
          (['better', 'same', 'worse'] as const).map((a) => (
            <button key={a} onClick={() => onAnswer(a)}>
              {a[0].toUpperCase() + a.slice(1)}
            </button>
          ))}
        {reminder.kind !== 'progress' && (
          <button className="link" onClick={onClose}>
            {reminder.kind === 'reapply' ? 'Done' : 'Not now'}
          </button>
        )}
      </div>
    </section>
  );
}

export function CareFlags({
  flags,
  onSummary,
  onDismiss,
}: {
  flags: CareFlag[];
  onSummary: (f: CareFlag) => void;
  onDismiss: (f: CareFlag) => void;
}) {
  const open = flags.filter((f) => !f.dismissed);
  if (open.length === 0) return null;
  return (
    <section className="card care">
      <h2>Worth a doctor's check</h2>
      {open.map((f) => (
        <div key={f.id} className="flag">
          <p>{f.message}</p>
          <div className="actions">
            <button onClick={() => onSummary(f)}>Summary for the doctor</button>
            <button className="link" onClick={() => onDismiss(f)}>
              Dismiss
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}

function OrderRow({ order, customerName, onAdvance }: { order: Order; customerName: string; onAdvance: () => void }) {
  const [showShared, setShowShared] = useState(false);
  const product = productById(order.productId);
  return (
    <li>
      <div className="product-head">
        <strong>
          {order.id} · {product.name}
        </strong>
        <span>{STATUS_LABELS[order.status]}</span>
      </div>
      <p className="muted">
        {chemistById(order.chemistId).name} · ₹{order.priceInr} · app margin ₹{order.marginInr} · placed {order.placedOn}
      </p>
      <div className="actions">
        {order.status !== 'delivered' && (
          <button className="small" onClick={onAdvance}>
            Simulate next step
          </button>
        )}
        <button className="link" onClick={() => setShowShared((s) => !s)}>
          {showShared ? 'Hide' : 'What the chemist sees'}
        </button>
      </div>
      {showShared && <pre>{JSON.stringify(chemistPayload(order, product, customerName), null, 2)}</pre>}
    </li>
  );
}

export function Orders({
  orders,
  customerName,
  onAdvance,
}: {
  orders: Order[];
  customerName: string;
  onAdvance: (id: string) => void;
}) {
  if (orders.length === 0) return null;
  return (
    <section className="card">
      <h2>Orders</h2>
      <ul className="plain">
        {orders.map((o) => (
          <OrderRow key={o.id} order={o} customerName={customerName} onAdvance={() => onAdvance(o.id)} />
        ))}
      </ul>
    </section>
  );
}

export function Routine({ routine }: { routine: RoutineItem[] }) {
  if (routine.length === 0) return null;
  return (
    <section className="card">
      <h2>My routine</h2>
      <ul className="plain">
        {routine.map((item) => {
          const product = productById(item.productId);
          return (
            <li key={item.productId}>
              <strong>{product.name}</strong>
              <p className="muted">
                Using since {item.startedOn} · current pack runs out about {runOutDate(item, product)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function SummaryDialog({ text, onClose }: { text: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: 'Health summary', text });
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    }
  };
  return (
    <div className="backdrop" role="dialog" aria-modal="true">
      <div className="card dialog">
        <h2>Summary for your doctor</h2>
        <pre>{text}</pre>
        <div className="actions">
          <button onClick={share}>{copied ? 'Copied' : 'Share or copy'}</button>
          <button className="link" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
