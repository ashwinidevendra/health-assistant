import { useMemo, useState } from 'react';
import { MEDICINE_SAMPLES, PRODUCTS, productById } from '../domain/catalogue.ts';
import type { CustomItem, Prescription, SkinType } from '../domain/types.ts';
import type { NewMedicine } from '../state.ts';
import { SkinTypePicker } from './SkinType.tsx';
import { Chip, Icon, Step, toggle } from './ui.tsx';

type Use = 'skincare' | 'supplements' | 'prescription';
type StepId = 'what' | 'products' | 'skin' | 'prescription' | 'review';

export interface TrackResult {
  productIds: string[];
  custom: { name: string; kind: CustomItem['kind'] }[];
  skinType?: SkinType;
  medicines: NewMedicine[];
  prescription?: Omit<Prescription, 'id' | 'uploadedOn'>;
}

function downscale(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Not an image'));
      img.onload = () => {
        const scale = Math.min(1, 800 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

const BLANK_MED = { sampleId: '', name: '', dose: '', timesPerDay: 1, packSize: 30 };

export function TrackFlow({
  age,
  skinType: knownSkinType,
  onCancel,
  onDone,
}: {
  age: number;
  skinType?: SkinType;
  onCancel: () => void;
  onDone: (r: TrackResult) => void;
}) {
  const [uses, setUses] = useState<Use[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [custom, setCustom] = useState<TrackResult['custom']>([]);
  const [customName, setCustomName] = useState('');
  const [query, setQuery] = useState('');
  const [skinType, setSkinType] = useState<SkinType | undefined>(knownSkinType);
  const [photo, setPhoto] = useState<{ fileName: string; imageDataUrl: string } | null>(null);
  const [medicines, setMedicines] = useState<NewMedicine[]>([]);
  const [med, setMed] = useState(BLANK_MED);
  const [at, setAt] = useState<StepId>('what');

  const wantsProducts = uses.includes('skincare') || uses.includes('supplements');
  const hasSkincare =
    picked.some((id) => productById(id).kind !== 'supplement') || custom.some((c) => c.kind === 'skincare');

  const steps = useMemo<StepId[]>(() => {
    const s: StepId[] = ['what'];
    if (wantsProducts) s.push('products');
    if (hasSkincare && !knownSkinType) s.push('skin');
    if (uses.includes('prescription')) s.push('prescription');
    s.push('review');
    return s;
  }, [wantsProducts, hasSkincare, knownSkinType, uses]);

  const index = steps.indexOf(at);
  const go = (delta: number) => {
    const next = steps[index + delta];
    if (next) setAt(next);
    else if (delta < 0) onCancel();
  };

  const visible = PRODUCTS.filter(
    (p) =>
      ((uses.includes('skincare') && p.kind !== 'supplement') || (uses.includes('supplements') && p.kind === 'supplement')) &&
      p.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const finish = () =>
    onDone({
      productIds: picked,
      custom,
      skinType: hasSkincare ? skinType : undefined,
      medicines,
      prescription: photo ?? undefined,
    });

  const total = steps.length;
  const common = { step: index + 1, total, onBack: () => go(-1) };

  if (at === 'what') {
    return (
      <Step
        {...common}
        title="What do you use now?"
        subtitle="Pick all that apply. You can add more later."
        action={
          <button className="primary" disabled={uses.length === 0} onClick={() => go(1)}>
            Continue
          </button>
        }
      >
        <div className="choice-list">
          {(
            [
              ['skincare', 'Skincare & hair care', 'Face wash, serums, sunscreen, hair products', 'sun'],
              ['supplements', 'Supplements', 'Vitamins, calcium, biotin and more', 'pill'],
              ['prescription', 'Prescription medicines', age >= 40 ? 'BP or sugar tablets: get dose and refill reminders' : 'BP, sugar or other regular tablets', 'camera'],
            ] as const
          ).map(([id, title, text, icon]) => (
            <button key={id} className={`choice${uses.includes(id) ? ' selected' : ''}`} onClick={() => setUses(toggle(uses, id))}>
              <Icon name={icon} />
              <span>
                <strong>{title}</strong>
                <small>{text}</small>
              </span>
              {id === 'prescription' && age >= 40 && <em className="badge">Popular at {age}</em>}
            </button>
          ))}
        </div>
      </Step>
    );
  }

  if (at === 'products') {
    return (
      <Step
        {...common}
        title="Which ones do you use?"
        subtitle="Tap to add. We'll show you the right order, tips and when to refill."
        action={
          <button className="primary" disabled={picked.length + custom.length === 0} onClick={() => go(1)}>
            Continue ({picked.length + custom.length})
          </button>
        }
      >
        <input className="search" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="chips">
          {visible.map((p) => (
            <Chip key={p.id} selected={picked.includes(p.id)} onClick={() => setPicked(toggle(picked, p.id))}>
              {p.name}
            </Chip>
          ))}
          {custom.map((c) => (
            <Chip key={c.name} selected onClick={() => setCustom(custom.filter((x) => x !== c))}>
              {c.name}
            </Chip>
          ))}
        </div>
        <form
          className="inline-add"
          onSubmit={(e) => {
            e.preventDefault();
            const name = customName.trim();
            if (!name) return;
            setCustom([...custom, { name, kind: uses.includes('skincare') ? 'skincare' : 'supplement' }]);
            setCustomName('');
          }}
        >
          <input placeholder="Can't find it? Type its name" value={customName} onChange={(e) => setCustomName(e.target.value)} />
          <button className="secondary" disabled={!customName.trim()}>
            Add
          </button>
        </form>
      </Step>
    );
  }

  if (at === 'skin') {
    return (
      <Step
        {...common}
        title="What's your skin type?"
        subtitle="So tips and suggestions suit your skin."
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

  if (at === 'prescription') {
    const sample = MEDICINE_SAMPLES.find((m) => m.id === med.sampleId);
    const canAdd = (sample || med.name.trim()) && med.timesPerDay > 0 && med.packSize > 0;
    return (
      <Step
        {...common}
        title="Add your prescription"
        subtitle="Upload a photo and confirm the medicines on it. We remind you of doses and refills; we never change your dose."
        action={
          <button className="primary" disabled={medicines.length === 0} onClick={() => go(1)}>
            Continue ({medicines.length} medicine{medicines.length === 1 ? '' : 's'})
          </button>
        }
      >
        <label className={`upload${photo ? ' done' : ''}`}>
          {photo ? <img src={photo.imageDataUrl} alt="Your prescription" /> : <Icon name="camera" size={30} />}
          <span>{photo ? `${photo.fileName} · tap to change` : 'Take or upload a photo of your prescription'}</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) setPhoto({ fileName: file.name, imageDataUrl: await downscale(file) });
            }}
          />
        </label>

        <div className="card med-form">
          <label>
            Medicine
            <select value={med.sampleId} onChange={(e) => setMed({ ...med, sampleId: e.target.value })}>
              <option value="">Other (type below)</option>
              {MEDICINE_SAMPLES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.dose} ({m.usedFor})
                </option>
              ))}
            </select>
          </label>
          {!sample && (
            <div className="row2">
              <input placeholder="Name" value={med.name} onChange={(e) => setMed({ ...med, name: e.target.value })} />
              <input placeholder="Dose, e.g. 5 mg" value={med.dose} onChange={(e) => setMed({ ...med, dose: e.target.value })} />
            </div>
          )}
          <div className="row2">
            <label>
              Times a day
              <select value={med.timesPerDay} onChange={(e) => setMed({ ...med, timesPerDay: Number(e.target.value) })}>
                {[1, 2, 3].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {!sample && (
              <label>
                Tablets per strip
                <input inputMode="numeric" value={med.packSize} onChange={(e) => setMed({ ...med, packSize: Number(e.target.value.replace(/\D/g, '')) })} />
              </label>
            )}
          </div>
          <button
            className="secondary"
            disabled={!canAdd}
            onClick={() => {
              setMedicines([
                ...medicines,
                sample
                  ? { name: sample.name, dose: sample.dose, timesPerDay: med.timesPerDay, packSize: sample.packSize, priceInr: sample.priceInr, sampleId: sample.id }
                  : { name: med.name.trim(), dose: med.dose.trim(), timesPerDay: med.timesPerDay, packSize: med.packSize },
              ]);
              setMed(BLANK_MED);
            }}
          >
            Add medicine
          </button>
        </div>
        {medicines.length > 0 && (
          <ul className="list">
            {medicines.map((m, i) => (
              <li key={i}>
                <Icon name="pill" size={18} /> {m.name} {m.dose} · {m.timesPerDay}x a day
                <button className="link" onClick={() => setMedicines(medicines.filter((_, j) => j !== i))}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </Step>
    );
  }

  return (
    <Step
      {...common}
      title="Your shelf is ready"
      subtitle="Here's what we'll look after for you."
      action={
        <button className="primary" onClick={finish}>
          Save my shelf
        </button>
      }
    >
      <ul className="list">
        {picked.map((id) => (
          <li key={id}>
            <Icon name="check" size={18} /> {productById(id).name}
          </li>
        ))}
        {custom.map((c) => (
          <li key={c.name}>
            <Icon name="check" size={18} /> {c.name}
          </li>
        ))}
        {medicines.map((m, i) => (
          <li key={`m${i}`}>
            <Icon name="pill" size={18} /> {m.name} {m.dose}, {m.timesPerDay}x a day
          </li>
        ))}
      </ul>
      {photo && <p className="fine">Prescription photo saved on this phone only.</p>}
    </Step>
  );
}
