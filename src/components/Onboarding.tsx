import { useState, type FormEvent } from 'react';
import { CONCERN_LABELS } from '../domain/catalogue.ts';
import type { Concern, Profile, SkinType, SymptomDuration } from '../domain/types.ts';

type QuizAnswers = Omit<Profile, 'createdOn'>;

const SKIN_TYPES: SkinType[] = ['oily', 'dry', 'combination', 'sensitive'];
const CONCERNS = Object.keys(CONCERN_LABELS) as Concern[];

const BLANK: QuizAnswers = {
  name: '',
  skinType: 'combination',
  concerns: [],
  symptomDuration: 'under-3-months',
  irregularPeriods: false,
  heavyPeriods: false,
  tiredOften: false,
  newFacialHair: false,
  acneOnJaw: false,
  currentProducts: '',
};

type Flag = 'irregularPeriods' | 'heavyPeriods' | 'tiredOften' | 'newFacialHair' | 'acneOnJaw';
const SIGNS: { key: Flag; label: string }[] = [
  { key: 'irregularPeriods', label: 'My periods are irregular' },
  { key: 'heavyPeriods', label: 'My periods are heavy' },
  { key: 'tiredOften', label: 'I feel tired most days' },
  { key: 'newFacialHair', label: 'I have noticed new facial hair' },
  { key: 'acneOnJaw', label: 'My acne is mostly along the jawline' },
];

export function Onboarding({ initial, onDone }: { initial: QuizAnswers | null; onDone: (a: QuizAnswers) => void }) {
  const [answers, setAnswers] = useState<QuizAnswers>(initial ?? BLANK);
  const set = <K extends keyof QuizAnswers>(key: K, value: QuizAnswers[K]) => setAnswers((a) => ({ ...a, [key]: value }));

  const toggleConcern = (c: Concern) =>
    set('concerns', answers.concerns.includes(c) ? answers.concerns.filter((x) => x !== c) : [...answers.concerns, c]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onDone({ ...answers, name: answers.name.trim() });
  };

  return (
    <form className="card quiz" onSubmit={submit}>
      <h1>Let's get to know your skin</h1>
      <p className="muted">6 quick questions, about 2 minutes. Your answers stay on this device.</p>

      <label>
        1. Your first name
        <input required value={answers.name} onChange={(e) => set('name', e.target.value)} />
      </label>

      <fieldset>
        <legend>2. Your skin type</legend>
        {SKIN_TYPES.map((t) => (
          <label key={t} className="chip">
            <input type="radio" name="skin" checked={answers.skinType === t} onChange={() => set('skinType', t)} />
            {t}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>3. What would you like help with?</legend>
        {CONCERNS.map((c) => (
          <label key={c} className="chip">
            <input type="checkbox" checked={answers.concerns.includes(c)} onChange={() => toggleConcern(c)} />
            {CONCERN_LABELS[c]}
          </label>
        ))}
      </fieldset>

      <label>
        4. How long have you had these?
        <select
          value={answers.symptomDuration}
          onChange={(e) => set('symptomDuration', e.target.value as SymptomDuration)}
        >
          <option value="under-3-months">Under 3 months</option>
          <option value="3-to-12-months">3 to 12 months</option>
          <option value="over-a-year">Over a year</option>
        </select>
      </label>

      <fieldset>
        <legend>5. Do any of these apply to you?</legend>
        {SIGNS.map((s) => (
          <label key={s.key} className="row">
            <input type="checkbox" checked={answers[s.key]} onChange={(e) => set(s.key, e.target.checked)} />
            {s.label}
          </label>
        ))}
      </fieldset>

      <label>
        6. Products you use now (optional)
        <input
          value={answers.currentProducts}
          placeholder="e.g. face wash, moisturiser"
          onChange={(e) => set('currentProducts', e.target.value)}
        />
      </label>

      <button type="submit" disabled={!answers.name.trim() || answers.concerns.length === 0}>
        See my plan
      </button>
    </form>
  );
}
