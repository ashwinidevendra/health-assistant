import { useState } from 'react';
import { OrdersTab } from './components/OrdersTab.tsx';
import { ShelfTab } from './components/ShelfTab.tsx';
import { ShopTab } from './components/ShopTab.tsx';
import { StartFlow } from './components/StartFlow.tsx';
import { SummaryDialog } from './components/SummaryDialog.tsx';
import { TodayTab } from './components/TodayTab.tsx';
import { TrackFlow } from './components/TrackFlow.tsx';
import { ChoosePath, Welcome } from './components/Welcome.tsx';
import { Disclaimer, Icon, type IconName } from './components/ui.tsx';
import { PRODUCTS } from './domain/catalogue.ts';
import { doctorSummary } from './domain/summary.ts';
import { useAppState } from './state.ts';

type Tab = 'today' | 'shelf' | 'shop' | 'orders';

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'today', label: 'Today', icon: 'today' },
  { id: 'shelf', label: 'Shelf', icon: 'shelf' },
  { id: 'shop', label: 'Shop', icon: 'bag' },
  { id: 'orders', label: 'Orders', icon: 'truck' },
];

export function App() {
  const [state, dispatch] = useAppState();
  const [tab, setTab] = useState<Tab>('today');
  const [summary, setSummary] = useState<string | null>(null);
  const { profile } = state;

  if (state.stage === 'welcome' || !profile) {
    return (
      <div className="app">
        <Welcome onDone={(name, age) => dispatch({ type: 'welcome', name, age })} />
      </div>
    );
  }
  if (state.stage === 'choose') {
    return (
      <div className="app">
        <ChoosePath name={profile.name} onChoose={(path) => dispatch({ type: 'choosePath', path })} />
      </div>
    );
  }
  if (state.stage === 'track') {
    return (
      <div className="app">
        <TrackFlow
          age={profile.age}
          skinType={profile.skinType}
          onCancel={() => dispatch({ type: 'cancelFlow' })}
          onDone={(r) => {
            dispatch({ type: 'finishTrack', ...r });
            setTab('shelf');
          }}
        />
      </div>
    );
  }
  if (state.stage === 'start') {
    return (
      <div className="app">
        <StartFlow
          age={profile.age}
          skinType={profile.skinType}
          savedAddress={state.address}
          onCancel={() => dispatch({ type: 'cancelFlow' })}
          onDone={(r) => {
            dispatch({ type: 'finishStart', ...r });
            setTab(r.orderNow ? 'orders' : 'shelf');
          }}
        />
      </div>
    );
  }

  return (
    <div className="app">
      <main className="screen tabbed">
        {tab === 'today' && (
          <TodayTab
            state={state}
            dispatch={dispatch}
            goTo={setTab}
            onSummary={(flag) =>
              setSummary(
                doctorSummary({
                  flag,
                  name: profile.name,
                  age: profile.age,
                  issues: profile.issues,
                  checkIns: state.checkIns,
                  shelf: state.shelf,
                  custom: state.custom,
                  medicines: state.medicines,
                  doseLog: state.doseLog,
                  products: PRODUCTS,
                  progress: state.progress,
                  today: state.today,
                }),
              )
            }
          />
        )}
        {tab === 'shelf' && <ShelfTab state={state} dispatch={dispatch} />}
        {tab === 'shop' && <ShopTab state={state} dispatch={dispatch} />}
        {tab === 'orders' && <OrdersTab state={state} dispatch={dispatch} />}
        <Disclaimer />
      </main>
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)} aria-current={tab === t.id}>
            <Icon name={t.icon} />
            <span>{t.label}</span>
            {t.id === 'today' && state.flags.some((f) => !f.dismissed) && <i className="dot" />}
          </button>
        ))}
      </nav>
      {summary && <SummaryDialog text={summary} onClose={() => setSummary(null)} />}
    </div>
  );
}
