import { useEffect, useReducer } from 'react';
import { PRODUCTS, chemistById, productById } from './domain/catalogue.ts';
import { newCareFlags } from './domain/careFlags.ts';
import { addDays, resumeToday, todayIso } from './domain/dates.ts';
import { advanceOrder, placeOrder } from './domain/orders.ts';
import { todaysReminder } from './domain/reminders.ts';
import type { CareFlag, CarePatternId, Order, Profile, Progress, ProgressAnswer, Reminder, RoutineItem } from './domain/types.ts';

/** Everything lives in this browser's storage only: the prototype has no server. */
export interface AppState {
  profile: Profile | null;
  /** Demo clock, so reminders and checks can be shown without waiting weeks. */
  today: string;
  address: string;
  orders: Order[];
  routine: RoutineItem[];
  progress: ProgressAnswer[];
  flags: CareFlag[];
  reminders: Reminder[];
  nextOrderNo: number;
}

export type Action =
  | { type: 'completeQuiz'; profile: Omit<Profile, 'createdOn'> }
  | { type: 'retakeQuiz' }
  | { type: 'placeOrder'; productId: string; chemistId: string; address: string }
  | { type: 'advanceOrder'; orderId: string }
  | { type: 'answerProgress'; productId: string; check: number; answer: Progress }
  | { type: 'dismissFlag'; id: CarePatternId }
  | { type: 'closeReminder'; key: string }
  | { type: 'advanceDays'; days: number }
  | { type: 'deleteAll' };

const STORAGE_KEY = 'health-assistant:v1';

function initialState(): AppState {
  return {
    profile: null,
    today: todayIso(),
    address: '',
    orders: [],
    routine: [],
    progress: [],
    flags: [],
    reminders: [],
    nextOrderNo: 1,
  };
}

function raiseFlags(state: AppState): AppState {
  if (!state.profile) return state;
  const raised = newCareFlags(state.profile, state.progress, state.flags, state.today);
  return raised.length ? { ...state, flags: [...state.flags, ...raised] } : state;
}

function recordTodaysReminder(state: AppState): AppState {
  if (!state.profile) return state;
  const reminder = todaysReminder({
    routine: state.routine,
    products: PRODUCTS,
    orders: state.orders,
    progress: state.progress,
    flags: state.flags,
    shown: state.reminders,
    today: state.today,
  });
  if (!reminder || reminder.on !== state.today) return state;
  const earlier = state.reminders.some((r) => r.key === reminder.key && r.on !== state.today);
  if (earlier) {
    // Left open on an earlier day: bring it back today.
    return { ...state, reminders: state.reminders.map((r) => (r.key === reminder.key ? reminder : r)) };
  }
  if (state.reminders.some((r) => r.key === reminder.key)) return state;
  return { ...state, reminders: [...state.reminders, reminder] };
}

function addToRoutine(routine: RoutineItem[], productId: string, deliveredOn: string): RoutineItem[] {
  const existing = routine.find((r) => r.productId === productId);
  if (existing) {
    return routine.map((r) => (r.productId === productId ? { ...r, packOpenedOn: deliveredOn } : r));
  }
  return [...routine, { productId, startedOn: deliveredOn, packOpenedOn: deliveredOn }];
}

function apply(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'completeQuiz':
      return raiseFlags({
        ...state,
        profile: { ...action.profile, createdOn: state.profile?.createdOn ?? state.today },
      });
    case 'retakeQuiz':
      return { ...state, profile: null };
    case 'placeOrder': {
      const order = placeOrder(
        `HA-${String(state.nextOrderNo).padStart(4, '0')}`,
        productById(action.productId),
        chemistById(action.chemistId),
        action.address,
        state.today,
      );
      return { ...state, address: action.address, orders: [order, ...state.orders], nextOrderNo: state.nextOrderNo + 1 };
    }
    case 'advanceOrder': {
      const order = state.orders.find((o) => o.id === action.orderId);
      if (!order) return state;
      const next = advanceOrder(order, state.today);
      return {
        ...state,
        orders: state.orders.map((o) => (o.id === order.id ? next : o)),
        routine:
          next.status === 'delivered' && order.status !== 'delivered'
            ? addToRoutine(state.routine, next.productId, state.today)
            : state.routine,
      };
    }
    case 'answerProgress': {
      const product = productById(action.productId);
      const mine = product.concerns.filter((c) => state.profile?.concerns.includes(c));
      const answer: ProgressAnswer = {
        productId: action.productId,
        concerns: mine.length ? mine : product.concerns,
        check: action.check,
        on: state.today,
        answer: action.answer,
      };
      return raiseFlags({ ...state, progress: [...state.progress, answer] });
    }
    case 'dismissFlag':
      return { ...state, flags: state.flags.map((f) => (f.id === action.id ? { ...f, dismissed: true } : f)) };
    case 'closeReminder':
      return { ...state, reminders: state.reminders.map((r) => (r.key === action.key ? { ...r, done: true } : r)) };
    case 'advanceDays':
      return { ...state, today: addDays(state.today, action.days) };
    case 'deleteAll':
      return initialState();
  }
}

function reducer(state: AppState, action: Action): AppState {
  return recordTodaysReminder(apply(state, action));
}

function load(): AppState {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return initialState();
  try {
    const restored = { ...initialState(), ...(JSON.parse(saved) as Partial<AppState>) };
    return recordTodaysReminder({ ...restored, today: resumeToday(restored.today, todayIso()) });
  } catch {
    return initialState();
  }
}

export function useAppState(): [AppState, (action: Action) => void] {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);
  return [state, dispatch];
}
