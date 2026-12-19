import { useState } from 'react';
import { SKIN_TYPE_LABELS } from '../domain/catalogue.ts';
import type { SkinType } from '../domain/types.ts';
import { Chip } from './ui.tsx';

const HELPER: { answer: string; type: SkinType }[] = [
  { answer: 'Tight or flaky', type: 'dry' },
  { answer: 'Shiny all over', type: 'oily' },
  { answer: 'Shiny only on forehead and nose', type: 'combination' },
  { answer: 'Red, itchy or stings easily', type: 'sensitive' },
];

/** Skin type picker with a one-question helper for women who are not sure. */
export function SkinTypePicker({ value, onChange }: { value?: SkinType; onChange: (t: SkinType) => void }) {
  const [helping, setHelping] = useState(false);
  return (
    <div className="stack">
      <div className="chips">
        {(Object.keys(SKIN_TYPE_LABELS) as SkinType[]).map((t) => (
          <Chip key={t} selected={value === t} onClick={() => onChange(t)}>
            {SKIN_TYPE_LABELS[t]}
          </Chip>
        ))}
      </div>
      {!helping ? (
        <button type="button" className="link" onClick={() => setHelping(true)}>
          Not sure? Help me find out
        </button>
      ) : (
        <div className="helper">
          <p>Two hours after washing your face, it feels…</p>
          {HELPER.map((h) => (
            <button
              type="button"
              key={h.type}
              className={`option${value === h.type ? ' selected' : ''}`}
              onClick={() => onChange(h.type)}
            >
              {h.answer}
              {value === h.type && <strong> → {SKIN_TYPE_LABELS[h.type]}</strong>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
