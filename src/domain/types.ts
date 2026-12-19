export type Concern = 'hair-fall' | 'acne' | 'pigmentation' | 'dryness' | 'dullness';
export type SkinType = 'oily' | 'dry' | 'combination' | 'sensitive';
export type SymptomDuration = 'under-3-months' | '3-to-12-months' | 'over-a-year';

/** Her quiz answers. Stays on her device. */
export interface Profile {
  name: string;
  skinType: SkinType;
  concerns: Concern[];
  symptomDuration: SymptomDuration;
  irregularPeriods: boolean;
  heavyPeriods: boolean;
  tiredOften: boolean;
  newFacialHair: boolean;
  acneOnJaw: boolean;
  currentProducts: string;
  /** ISO date (YYYY-MM-DD) she finished the quiz. */
  createdOn: string;
}

export type ProductKind = 'skincare' | 'haircare' | 'supplement';

export interface Product {
  id: string;
  name: string;
  kind: ProductKind;
  concerns: Concern[];
  /** Skin types it suits; absent means all. */
  skinTypes?: SkinType[];
  priceInr: number;
  packSize: number;
  unit: 'ml' | 'g' | 'tablets';
  /** Typical amount used per day, in `unit`. */
  dailyUse: number;
  /** Products that need a daily reapply Reminder, such as sunscreen. */
  reapplyDaily?: boolean;
  tips: string[];
  /** The app's margin on each Order, as a percentage of price. */
  marginPct: number;
}

export interface PartnerChemist {
  id: string;
  name: string;
  distanceKm: number;
  stock: string[];
}

export type OrderStatus = 'placed' | 'accepted' | 'out-for-delivery' | 'delivered';

export interface Order {
  id: string;
  productId: string;
  chemistId: string;
  placedOn: string;
  status: OrderStatus;
  priceInr: number;
  marginInr: number;
  address: string;
  deliveredOn?: string;
}

/** A product she is using, added when its Order is delivered. */
export interface RoutineItem {
  productId: string;
  /** First delivery; progress checks count from here. */
  startedOn: string;
  /** Latest delivery; refill timing counts from here. */
  packOpenedOn: string;
}

export type Progress = 'better' | 'same' | 'worse';

export interface ProgressAnswer {
  productId: string;
  /** Her concerns this product covers; the answer counts for each. */
  concerns: Concern[];
  /** Which 4-weekly check this answers: 1, 2, 3... */
  check: number;
  on: string;
  answer: Progress;
}

export type CarePatternId =
  | 'hair-fall-irregular-periods'
  | 'heavy-periods-tired-or-hair-fall'
  | 'jaw-acne-hormonal-signs'
  | `no-improvement:${Concern}`;

export interface CareFlag {
  id: CarePatternId;
  /** The Shop concern it pauses; null when no concern applies. */
  concern: Concern | null;
  doctor: string;
  message: string;
  raisedOn: string;
  dismissed: boolean;
}

export type ReminderKind = 'refill' | 'progress' | 'reapply';

export interface Reminder {
  /** Unique per occurrence, so each is shown once. */
  key: string;
  kind: ReminderKind;
  productId: string;
  message: string;
  /** For progress checks: which check this is. */
  check?: number;
  /** Day it was shown. */
  on: string;
  /** She acted on it or closed it. */
  done?: boolean;
}
