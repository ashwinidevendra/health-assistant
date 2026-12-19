import { useMemo, useState } from 'react';
import { CONCERN_LABELS, SKIN_CONCERNS, SUPPLEMENT_GOALS, productById } from '../domain/catalogue.ts';
import { SUPPLEMENT_NOTE } from '../domain/recommend.ts';
import { ageBand, starterRoutine } from '../domain/starter.ts';
import type { Concern, Goal, SkinType } from '../domain/types.ts';
import { SkinTypePicker } from './SkinType.tsx';
import { Chip, Icon, Step, toggle } from './ui.tsx';

type StepId = 'goals' | 'skin' | 'issues' | 'pregnancy' | 'routine';

export interface StartResult {
  goals: Goal[];
  issues: Concern[];
  skinType?: SkinType;
  pregnantOrTrying?: boolean;
  productIds: string[];
  orderNow: boolean;
  address: string;
}

const BAND_TEXT = { 'under-25': 'under 25', '25-34': '25 to 34', '35-plus': '35 and over' } as const;

export function StartFlow({
  age,
  skinType: knownSkinType,
  savedAddress,
  onCancel,
  onDone,
}: {
  age: number;
  skinType?: SkinType;
  savedAddress: string;
  onCancel: () => void;
  onDone: (r: StartResult) => void;
}) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [skinType, setSkinType] = useState<SkinType | undefined>(knownSkinType);
  const [issues, setIssues] = useState<Concern[]>([]);
  const [pregnant, setPregnant] = useState<boolean | undefined>(undefined);
  const [removed, setRemoved] = useState<string[]>([]);
  const [address, setAddress] = useState(savedAddress);
  const [at, setAt] = useState<StepId>('goals');

  const skincare = goals.includes('skincare');
  const steps = useMemo<StepId[]>(
    () => ['goals', ...(skincare && !knownSkinType ? (['skin'] as const) : []), 'issues', ...(skincare ? (['pregnancy'] as const) : []), 'routine'],
    [skincare, knownSkinType],
  );
  const index = steps.indexOf(at);
  const go = (delta: number) => {
    const next = steps[index + delta];
    if (next) setAt(next);
    else if (delta < 0) onCancel();
  };
  const common = { step: index + 1, total: steps.length, onBack: () => go(-1) };

  const routine = starterRoutine({ age, goals, issues, skinType, pregnantOrTrying: pregnant });
  const selected = routine.filter((id) => !removed.includes(id));
  const total = selected.reduce((sum, id) => sum + productById(id).priceInr, 0);
  const issueOptions = [...new Set([...(skincare ? SKIN_CONCERNS : []), ...(goals.includes('supplements') ? SUPPLEMENT_GOALS : [])])];

  const finish = (orderNow: boolean) =>
    onDone({ goals, issues, skinType: skincare ? skinType : undefined, pregnantOrTrying: pregnant, productIds: selected, orderNow, address: address.trim() });

  if (at === 'goals') {
    return (
      <Step
        {...common}
        title="What would you like to start?"
        subtitle="Choose one or both."
        action={
          <button className="primary" disabled={goals.length === 0} onClick={() => go(1)}>
            Continue
          </button>
        }
      >
        <div className="tiles small">
          <button className={`tile tile-track${skincare ? ' selected' : ''}`} onClick={() => setGoals(toggle(goals, 'skincare'))}>
            <span className="tile-icon">
              <Icon name="sun" size={26} />
            </span>
            <span className="tile-title">Skincare</span>
            <span className="tile-text">Cleanser, serum, moisturiser, sunscreen</span>
          </button>
          <button
            className={`tile tile-start${goals.includes('supplements') ? ' selected' : ''}`}
            onClick={() => setGoals(toggle(goals, 'supplements'))}
          >
            <span className="tile-icon">
              <Icon name="pill" size={26} />
            </span>
            <span className="tile-title">Supplements</span>
            <span className="tile-text">Everyday nutrition for your age</span>
          </button>
        </div>
      </Step>
    );
  }

  if (at === 'skin') {
    return (
      <Step
        {...common}
        title="What's your skin type?"
        action={
          <button className="primary" disabled={!skinType} onClick={() => go(1)}>
            Continue
          </button>
        }
      >
        <SkinTypePicker value={skinType} onChange={setSkinType} />
      </Step>
    );
  }

  if (at === 'issues') {
    return (
      <Step
        {...common}
        title="What would you like help with?"
        subtitle="Optional: pick any that bother you, or skip for a basic routine."
        action={
          <button className="primary" onClick={() => go(1)}>
            {issues.length ? `Continue (${issues.length})` : 'Skip'}
          </button>
        }
      >
        <div className="chips">
          {issueOptions.map((c) => (
            <Chip key={c} selected={issues.includes(c)} onClick={() => setIssues(toggle(issues, c))}>
              {CONCERN_LABELS[c]}
            </Chip>
          ))}
        </div>
      </Step>
    );
  }

  if (at === 'pregnancy') {
    return (
      <Step
        {...common}
        title="Are you pregnant or trying to conceive?"
        subtitle="Some ingredients, like retinol, are not advised in pregnancy. We'll leave them out."
        action={
          <button className="primary" disabled={pregnant === undefined} onClick={() => go(1)}>
            Continue
          </button>
        }
      >
        <div className="chips">
          <Chip selected={pregnant === true} onClick={() => setPregnant(true)}>
            Yes
          </Chip>
          <Chip selected={pregnant === false} onClick={() => setPregnant(false)}>
            No
          </Chip>
        </div>
      </Step>
    );
  }

  return (
    <Step
      {...common}
      title="Your starter routine"
      subtitle={`Picked for women ${BAND_TEXT[ageBand(age)]}${skinType ? ` with ${skinType} skin` : ''}. Remove anything you don't want.`}
      action={
        <div className="stack">
          <input placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
          <button className="primary" disabled={selected.length === 0 || !address.trim()} onClick={() => finish(true)}>
            Order for home delivery · ₹{total}
          </button>
          <button className="link" disabled={selected.length === 0} onClick={() => finish(false)}>
            I'll buy them myself, just add to my shelf
          </button>
        </div>
      }
    >
      {routine.length === 0 && (
        <p className="note">At your age most women don't need supplements without a reason. Pick a goal on the last step, or ask your doctor.</p>
      )}
      <ul className="routine-cards">
        {routine.map((id, i) => {
          const p = productById(id);
          const on = !removed.includes(id);
          return (
            <li key={id} className={on ? '' : 'off'}>
              <span className="step-no">{i + 1}</span>
              <div>
                <strong>{p.name}</strong>
                <small>
                  {p.time === 'am' ? 'Morning' : p.time === 'pm' ? 'Night' : 'Morning & night'} · ₹{p.priceInr}
                </small>
                <small className="tip">{p.tips[0]}</small>
                {p.kind === 'supplement' && <small className="note">{SUPPLEMENT_NOTE}</small>}
              </div>
              <button className={`added${on ? ' on' : ''}`} onClick={() => setRemoved(toggle(removed, id))}>
                {on ? (
                  <>
                    <Icon name="check" size={14} /> Added
                  </>
                ) : (
                  'Add'
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </Step>
  );
}
