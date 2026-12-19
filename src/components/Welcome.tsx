import { useState } from 'react';
import type { Path } from '../domain/types.ts';
import { Disclaimer, Icon } from './ui.tsx';

export function Welcome({ onDone }: { onDone: (name: string, age: number) => void }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const ageNum = Number(age);
  const valid = name.trim().length > 0 && Number.isInteger(ageNum) && ageNum >= 16 && ageNum <= 100;

  return (
    <div className="screen welcome">
      <div className="welcome-hero">
        <div className="logo">
          <Icon name="heart" size={28} />
        </div>
        <h1>Your skin, your health, simplified</h1>
        <p className="lead">A gentle assistant for your routine, supplements and medicines. No daily tracking needed.</p>
      </div>
      <form
        className="card welcome-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onDone(name.trim(), ageNum);
        }}
      >
        <label>
          What should we call you?
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" autoFocus />
        </label>
        <label>
          Your age
          <input inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, ''))} placeholder="e.g. 32" />
        </label>
        <button className="primary" disabled={!valid}>
          Continue
        </button>
        <p className="fine">Everything you share stays on this phone.</p>
      </form>
      <Disclaimer />
    </div>
  );
}

export function ChoosePath({ name, onChoose }: { name: string; onChoose: (path: Path) => void }) {
  return (
    <div className="screen choose">
      <p className="eyebrow">Hi {name}</p>
      <h1>What would you like to do today?</h1>
      <div className="tiles">
        <button className="tile tile-track" onClick={() => onChoose('track')}>
          <span className="tile-icon">
            <Icon name="routine" size={30} />
          </span>
          <span className="tile-title">Track my routine</span>
          <span className="tile-text">Products, supplements or a BP / sugar prescription you already use.</span>
          <span className="tile-eg">Refill reminders · how-to tips · dose reminders</span>
        </button>
        <button className="tile tile-start" onClick={() => onChoose('start')}>
          <span className="tile-icon">
            <Icon name="sprout" size={30} />
          </span>
          <span className="tile-title">Start fresh</span>
          <span className="tile-text">Get a simple routine for your age and goals, delivered from a chemist near you.</span>
          <span className="tile-eg">Skincare · supplements · picked for you</span>
        </button>
      </div>
      <Disclaimer />
    </div>
  );
}
