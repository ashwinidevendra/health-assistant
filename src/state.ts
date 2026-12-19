import { useEffect, useReducer } from 'react';
import { PRODUCTS, nearestChemistWith, productById } from './domain/catalogue.ts';
import { newCareFlags } from './domain/careFlags.ts';
import { addDays, daysBetween, resumeToday, todayIso } from './domain/dates.ts';
import { advanceOrder, orderMedicine, orderProduct } from './domain/orders.ts';
import { todaysReminder } from './domain/reminders.ts';
import type {
  CareFlag,
  CarePatternId,
  CheckIn,
  Concern,
  CustomItem,
  DoseLog,
  Goal,
  Medicine,
  Order,
  Path,
  Prescription,
  Profile,
  Progress,
  ProgressAnswer,
  Reminder,
  ShelfProduct,
  Sign,
  SkinType,
} from './domain/types.ts';

export type Stage = 'welcome' | 'choose' | 'track' | 'start' | 'app';

/** Everything lives in this browser's storage only: the prototype has no server. */
export interface AppState {
  stage: Stage;
  /** True once she has finished either flow at least once. */
  onboarded: boolean;
  profile: Profile | null;
  /** Demo clock, so reminders and checks can be shown without waiting weeks. */
  today: string;
  address: string;
  shelf: ShelfProduct[];
  custom: CustomItem[];
  medicines: Medicine[];
  prescriptions: Prescription[];
  doseLog: DoseLog[];
  orders: Order[];
  progress: ProgressAnswer[];
  checkIns: CheckIn[];
  flags: CareFlag[];
  reminders: Reminder[];
  nextId: number;
}

export type NewMedicine = Omit<Medicine, 'id' | 'startedOn' | 'packOpenedOn' | 'prescriptionId'>;

export type Action =
  | { type: 'welcome'; name: string; age: number }
  | { type: 'choosePath'; path: Path }
  | { type: 'openFlow'; flow: 'track' | 'start' }
  | { type: 'cancelFlow' }
  | {
      type: 'finishTrack';
      productIds: string[];
      custom: { name: string; kind: CustomItem['kind'] }[];
      skinType?: SkinType;
      medicines: NewMedicine[];
      prescription?: Omit<Prescription, 'id' | 'uploadedOn'>;
    }
  | {
      type: 'finishStart';
      goals: Goal[];
      issues: Concern[];
      skinType?: SkinType;
      pregnantOrTrying?: boolean;
      productIds: string[];
      orderNow: boolean;
      address: string;
    }
  | { type: 'placeOrder'; productId: string; address: string }
  | { type: 'orderMedicine'; medicineId: string; address: string; consent: boolean }
  | { type: 'advanceOrder'; orderId: string }
  | { type: 'answerProgress'; productId: string; check: number; answer: Progress }
  | { type: 'checkIn'; signs: Sign[] }
  | { type: 'markDose'; medicineId: string; taken: number }
  | { type: 'removeShelf'; productId: string }
  | { type: 'dismissFlag'; id: CarePatternId }
  | { type: 'closeReminder'; key: string }
  | { type: 'advanceDays'; days: number }
  | { type: 'deleteAll' };

const STORAGE_KEY = 'health-assistant:v2';
export const CHECK_IN_EVERY_DAYS = 14;

function initialState(): AppState {
  return {
    stage: 'welcome',
    onboarded: false,
    profile: null,
    today: todayIso(),
    address: '',
    shelf: [],
    custom: [],
    medicines: [],
    prescriptions: [],
    doseLog: [],
    orders: [],
    progress: [],
    checkIns: [],
    flags: [],
    reminders: [],
    nextId: 1,
  };
}

/** Her picked issues plus the concerns of products on her shelf. */
export function careConcerns(state: AppState): Concern[] {
  const fromShelf = state.shelf.flatMap((s) => productById(s.productId).concerns);
  return [...new Set([...(state.profile?.issues ?? []), ...fromShelf])];
}

export function checkInDue(state: AppState): boolean {
  const last = [...state.checkIns].sort((a, b) => a.on.localeCompare(b.on)).at(-1);
  return !last || daysBetween(last.on, state.today) >= CHECK_IN_EVERY_DAYS;
}

function raiseFlags(state: AppState): AppState {
  if (!state.onboarded) return state;
  const raised = newCareFlags(
    {
      concerns: careConcerns(state),
      checkIns: state.checkIns,
      progress: state.progress,
      medicines: state.medicines,
      doseLog: state.doseLog,
      today: state.today,
    },
    state.flags,
  );
  return raised.length ? { ...state, flags: [...state.flags, ...raised] } : state;
}

function recordTodaysReminder(state: AppState): AppState {
  if (!state.onboarded) return state;
  const reminder = todaysReminder({
    shelf: state.shelf,
    medicines: state.medicines,
    products: PRODUCTS,
    orders: state.orders,
    progress: state.progress,
    flags: state.flags,
    shown: state.reminders,
    today: state.today,
  });
  if (!reminder || reminder.on !== state.today) return state;
  const existing = state.reminders.find((r) => r.key === reminder.key);
  if (!existing) return { ...state, reminders: [...state.reminders, reminder] };
  if (existing.on !== state.today) {
    // Left open on an earlier day: bring it back today.
    return { ...state, reminders: state.reminders.map((r) => (r.key === reminder.key ? reminder : r)) };
  }
  return state;
}

function addToShelf(shelf: ShelfProduct[], productId: string, on: string): ShelfProduct[] {
  if (shelf.some((s) => s.productId === productId)) {
    return shelf.map((s) => (s.productId === productId ? { ...s, packOpenedOn: on } : s));
  }
  return [...shelf, { productId, startedOn: on, packOpenedOn: on }];
}

function nextOrderId(state: AppState): string {
  return `HA-${String(state.nextId).padStart(4, '0')}`;
}

function placeProductOrder(state: AppState, productId: string, address: string): AppState {
  const chemist = nearestChemistWith(productId);
  if (!chemist) return state;
  const order = orderProduct(nextOrderId(state), productById(productId), chemist, address, state.today);
  return { ...state, address, orders: [order, ...state.orders], nextId: state.nextId + 1 };
}

function apply(state: AppState, action: Action): AppState {
  const today = state.today;
  switch (action.type) {
    case 'welcome':
      return {
        ...state,
        stage: 'choose',
        profile: { name: action.name, age: action.age, goals: [], issues: [], createdOn: today },
      };
    case 'choosePath':
      if (!state.profile) return state;
      return { ...state, stage: action.path, profile: { ...state.profile, path: action.path } };
    case 'openFlow':
      return { ...state, stage: action.flow };
    case 'cancelFlow':
      return { ...state, stage: state.onboarded ? 'app' : 'choose' };
    case 'finishTrack': {
      if (!state.profile) return state;
      let nextId = state.nextId;
      let prescriptions = state.prescriptions;
      let prescriptionId: string | undefined;
      if (action.prescription) {
        prescriptionId = `rx-${nextId++}`;
        prescriptions = [...prescriptions, { ...action.prescription, id: prescriptionId, uploadedOn: today }];
      }
      const medicines: Medicine[] = action.medicines.map((m) => ({
        ...m,
        id: `med-${nextId++}`,
        startedOn: today,
        packOpenedOn: today,
        prescriptionId,
      }));
      const custom: CustomItem[] = action.custom.map((c) => ({ ...c, id: `custom-${nextId++}`, addedOn: today }));
      const goals = new Set(state.profile.goals);
      if (action.productIds.some((id) => productById(id).kind !== 'supplement')) goals.add('skincare');
      if (action.productIds.some((id) => productById(id).kind === 'supplement')) goals.add('supplements');
      return {
        ...state,
        stage: 'app',
        onboarded: true,
        profile: { ...state.profile, skinType: action.skinType ?? state.profile.skinType, goals: [...goals] },
        shelf: action.productIds.reduce((shelf, id) => addToShelf(shelf, id, today), state.shelf),
        custom: [...state.custom, ...custom],
        medicines: [...state.medicines, ...medicines],
        prescriptions,
        nextId,
      };
    }
    case 'finishStart': {
      if (!state.profile) return state;
      let next: AppState = {
        ...state,
        stage: 'app',
        onboarded: true,
        profile: {
          ...state.profile,
          goals: [...new Set([...state.profile.goals, ...action.goals])],
          issues: [...new Set([...state.profile.issues, ...action.issues])],
          skinType: action.skinType ?? state.profile.skinType,
          pregnantOrTrying: action.pregnantOrTrying ?? state.profile.pregnantOrTrying,
        },
      };
      if (action.orderNow) {
        for (const id of action.productIds) next = placeProductOrder(next, id, action.address);
      } else {
        next = { ...next, shelf: action.productIds.reduce((shelf, id) => addToShelf(shelf, id, today), next.shelf) };
      }
      return next;
    }
    case 'placeOrder':
      return placeProductOrder(state, action.productId, action.address);
    case 'orderMedicine': {
      const medicine = state.medicines.find((m) => m.id === action.medicineId);
      const chemist = medicine?.sampleId ? nearestChemistWith(medicine.sampleId) : undefined;
      if (!medicine || !chemist) return state;
      const order = orderMedicine(nextOrderId(state), medicine, chemist, action.address, today, action.consent);
      if (!order) return state;
      return { ...state, address: action.address, orders: [order, ...state.orders], nextId: state.nextId + 1 };
    }
    case 'advanceOrder': {
      const order = state.orders.find((o) => o.id === action.orderId);
      if (!order) return state;
      const next = advanceOrder(order, today);
      const justDelivered = next.status === 'delivered' && order.status !== 'delivered';
      return {
        ...state,
        orders: state.orders.map((o) => (o.id === order.id ? next : o)),
        shelf: justDelivered && order.itemType === 'product' ? addToShelf(state.shelf, order.itemId, today) : state.shelf,
        medicines:
          justDelivered && order.itemType === 'medicine'
            ? state.medicines.map((m) => (m.id === order.itemId ? { ...m, packOpenedOn: today } : m))
            : state.medicines,
      };
    }
    case 'answerProgress': {
      const product = productById(action.productId);
      const mine = product.concerns.filter((c) => careConcerns(state).includes(c));
      const answer: ProgressAnswer = {
        productId: action.productId,
        concerns: mine.length ? mine : product.concerns,
        check: action.check,
        on: today,
        answer: action.answer,
      };
      return { ...state, progress: [...state.progress, answer] };
    }
    case 'checkIn':
      return { ...state, checkIns: [...state.checkIns, { on: today, signs: action.signs }] };
    case 'markDose': {
      const others = state.doseLog.filter((l) => !(l.medicineId === action.medicineId && l.on === today));
      return { ...state, doseLog: [...others, { medicineId: action.medicineId, on: today, taken: action.taken }] };
    }
    case 'removeShelf':
      return { ...state, shelf: state.shelf.filter((s) => s.productId !== action.productId) };
    case 'dismissFlag':
      return { ...state, flags: state.flags.map((f) => (f.id === action.id ? { ...f, dismissed: true } : f)) };
    case 'closeReminder':
      return { ...state, reminders: state.reminders.map((r) => (r.key === action.key ? { ...r, done: true } : r)) };
    case 'advanceDays':
      return { ...state, today: addDays(today, action.days) };
    case 'deleteAll':
      return initialState();
  }
}

function reducer(state: AppState, action: Action): AppState {
  return recordTodaysReminder(raiseFlags(apply(state, action)));
}

function load(): AppState {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return initialState();
  try {
    const restored = { ...initialState(), ...(JSON.parse(saved) as Partial<AppState>) };
    return recordTodaysReminder(raiseFlags({ ...restored, today: resumeToday(restored.today, todayIso()) }));
  } catch {
    return initialState();
  }
}

export function useAppState(): [AppState, (action: Action) => void] {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full (large prescription photo): keep working in memory.
    }
  }, [state]);
  return [state, dispatch];
}
