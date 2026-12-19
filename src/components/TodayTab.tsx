import { useState } from 'react';
import { SIGN_LABELS, productById } from '../domain/catalogue.ts';
import { takenOn } from '../domain/doses.ts';
import { personalTips, tipOfTheDay, type PersonalTip, type TipCategory } from '../domain/tips.ts';
import type { CareFlag, Progress, Reminder, Sign } from '../domain/types.ts';
import { checkInDue, type Action, type AppState } from '../state.ts';
import { Chip, Icon, toggle } from './ui.tsx';

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function ReminderCard({
  reminder,
  savedAddress,
  onReorder,
  onAnswer,
  onClose,
}: {
  reminder: Reminder;
  savedAddress: string;
  onReorder: (address: string) => void;
  onAnswer: (a: Progress) => void;
  onClose: () => void;
}) {
  const [address, setAddress] = useState(savedAddress);
  const label = { refill: 'Refill soon', 'medicine-refill': 'Medicine refill', progress: '4-week check', reapply: 'Reminder' }[reminder.kind];
  return (
    <section className="card reminder">
      <p className="eyebrow">{label}</p>
      <p className="big">{reminder.message}</p>
      <div className="actions">
        {reminder.kind === 'refill' && !savedAddress && (
          <input placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
        )}
        {reminder.kind === 'refill' && (
          <button className="primary small" disabled={!address.trim()} onClick={() => onReorder(address.trim())}>
            Reorder in one tap
          </button>
        )}
        {reminder.kind === 'medicine-refill' && (
          <button className="primary small" onClick={() => onReorder('')}>
            Go to my medicines
          </button>
        )}
        {reminder.kind === 'progress' &&
          (['better', 'same', 'worse'] as const).map((a) => (
            <button key={a} className="secondary small" onClick={() => onAnswer(a)}>
              {a === 'better' ? 'Better' : a === 'same' ? 'No change' : 'Worse'}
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

function CheckInCard({ onSave }: { onSave: (signs: Sign[]) => void }) {
  const [signs, setSigns] = useState<Sign[]>([]);
  return (
    <section className="card checkin">
      <p className="eyebrow">2-week check-in · optional</p>
      <p className="big">How have you been lately?</p>
      <p className="muted">Tap anything you've noticed. It helps us tell you when something is worth a doctor's look.</p>
      <div className="chips">
        {(Object.keys(SIGN_LABELS) as Sign[]).map((s) => (
          <Chip key={s} selected={signs.includes(s)} onClick={() => setSigns(toggle(signs, s))}>
            {SIGN_LABELS[s]}
          </Chip>
        ))}
      </div>
      <div className="actions">
        <button className="primary small" onClick={() => onSave(signs)}>
          {signs.length ? 'Save' : 'All good'}
        </button>
        <button className="link" onClick={() => onSave([])}>
          Skip
        </button>
      </div>
    </section>
  );
}

function TipsTile({ tips, today }: { tips: PersonalTip[]; today: string }) {
  const categories = (['skincare', 'supplements'] as const).filter((c) => tips.some((t) => t.category === c));
  const [picked, setPicked] = useState<TipCategory>('skincare');
  const [all, setAll] = useState(false);
  if (categories.length === 0) return null;
  const category = categories.includes(picked) ? picked : categories[0];
  const setCategory = setPicked;
  const list = tips.filter((t) => t.category === category);
  const tip = tipOfTheDay(list, today);
  return (
    <section className="tile tile-tips">
      <div className="tips-head">
        <span className="tile-icon">
          <Icon name="bulb" size={24} />
        </span>
        <span>
          <span className="tile-title">Tips for you</span>
          <small>Picked for your skin, age and what you use</small>
        </span>
      </div>
      {categories.length > 1 && (
        <div className="segmented" role="tablist">
          {categories.map((c) => (
            <button key={c} role="tab" aria-selected={category === c} className={category === c ? 'on' : ''} onClick={() => setCategory(c)}>
              {c === 'skincare' ? 'Skincare' : 'Supplements'}
            </button>
          ))}
        </div>
      )}
      {tip && (
        <div className="tip-today">
          <p className="big">{tip.text}</p>
          <small>{tip.why}</small>
        </div>
      )}
      {list.length > 1 && (
        <button className="link" onClick={() => setAll(!all)}>
          {all ? 'Show less' : `See all ${list.length} ${category} tips`}
        </button>
      )}
      {all && (
        <ul className="tip-list">
          {list
            .filter((t) => t !== tip)
            .map((t) => (
              <li key={t.text}>
                {t.text}
                <small>{t.why}</small>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}

export function TodayTab({
  state,
  dispatch,
  onSummary,
  goTo,
}: {
  state: AppState;
  dispatch: (a: Action) => void;
  onSummary: (f: CareFlag) => void;
  goTo: (tab: 'shelf') => void;
}) {
  const profile = state.profile;
  if (!profile) return null;
  const reminder = state.reminders.find((r) => r.on === state.today && !r.done);
  const openFlags = state.flags.filter((f) => !f.dismissed);
  const shelfCount = state.shelf.length + state.custom.length;

  return (
    <>
      <header className="hero">
        <p className="eyebrow">{new Date(`${state.today}T00:00:00`).toDateString()}</p>
        <h1>
          {greeting()}, {profile.name}
        </h1>
      </header>

      {openFlags.map((f) => (
        <section key={f.id} className="card care">
          <p className="eyebrow">Worth a doctor's check</p>
          <p>{f.message}</p>
          <div className="actions">
            <button className="primary small" onClick={() => onSummary(f)}>
              Summary for the doctor
            </button>
            <button className="link" onClick={() => dispatch({ type: 'dismissFlag', id: f.id })}>
              Dismiss
            </button>
          </div>
        </section>
      ))}

      {reminder && (
        <ReminderCard
          reminder={reminder}
          savedAddress={state.address}
          onReorder={(address) => {
            if (reminder.kind === 'refill') dispatch({ type: 'placeOrder', productId: reminder.itemId, address });
            else goTo('shelf');
            dispatch({ type: 'closeReminder', key: reminder.key });
          }}
          onAnswer={(answer) => {
            dispatch({ type: 'answerProgress', productId: reminder.itemId, check: reminder.check ?? 1, answer });
            dispatch({ type: 'closeReminder', key: reminder.key });
          }}
          onClose={() => dispatch({ type: 'closeReminder', key: reminder.key })}
        />
      )}

      {state.medicines.length > 0 && (
        <section className="card">
          <h2>
            <Icon name="pill" size={18} /> Today's medicines
          </h2>
          <ul className="doses">
            {state.medicines.map((m) => {
              const taken = takenOn(state.doseLog, m.id, state.today);
              return (
                <li key={m.id}>
                  <span>
                    <strong>
                      {m.name} {m.dose}
                    </strong>
                    <small>
                      {taken} of {m.timesPerDay} taken
                    </small>
                  </span>
                  <span className="dose-dots">
                    {Array.from({ length: m.timesPerDay }, (_, i) => (
                      <button
                        key={i}
                        className={`dose${i < taken ? ' on' : ''}`}
                        aria-label={`Dose ${i + 1} ${i < taken ? 'taken' : 'not taken'}`}
                        onClick={() => dispatch({ type: 'markDose', medicineId: m.id, taken: i < taken ? i : i + 1 })}
                      >
                        <Icon name="check" size={14} />
                      </button>
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <TipsTile
        today={state.today}
        tips={personalTips({
          age: profile.age,
          skinType: profile.skinType,
          issues: profile.issues,
          pregnantOrTrying: profile.pregnantOrTrying,
          shelf: state.shelf.map((s) => productById(s.productId)),
          medicines: state.medicines,
        })}
      />

      {checkInDue(state) && <CheckInCard onSave={(signs) => dispatch({ type: 'checkIn', signs })} />}

      {shelfCount > 0 && (
        <button className="card link-card" onClick={() => goTo('shelf')}>
          <span>
            <strong>Your routine</strong>
            <small>
              {state.shelf.map((s) => productById(s.productId).name).slice(0, 2).join(', ')}
              {shelfCount > 2 ? ` and ${shelfCount - 2} more` : ''}
            </small>
          </span>
          <Icon name="home" />
        </button>
      )}

      <section className="card demo">
        <p className="eyebrow">Prototype controls · sample data</p>
        <p className="muted">Demo clock: {state.today}</p>
        <div className="actions">
          {[1, 7, 28].map((d) => (
            <button key={d} className="secondary small" onClick={() => dispatch({ type: 'advanceDays', days: d })}>
              +{d === 1 ? '1 day' : d === 7 ? '1 week' : '4 weeks'}
            </button>
          ))}
          <button
            className="danger small"
            onClick={() => {
              if (window.confirm('Delete all your data from this phone?')) dispatch({ type: 'deleteAll' });
            }}
          >
            Delete my data
          </button>
        </div>
      </section>
    </>
  );
}
