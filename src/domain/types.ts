export type SkinConcern = 'acne' | 'pigmentation' | 'dryness' | 'dullness' | 'fine-lines';
export type BodyConcern = 'hair-fall' | 'low-energy' | 'bone-health';
export type Concern = SkinConcern | BodyConcern;
export type SkinType = 'oily' | 'dry' | 'combination' | 'sensitive';
export type Goal = 'skincare' | 'supplements';
export type Path = 'track' | 'start';

/** Who she is. Stays on her device. */
export interface Profile {
  name: string;
  age: number;
  /** The tile she chose on first use; unset until she picks one. */
  path?: Path;
  /** Asked only when she adds or starts skincare. */
  skinType?: SkinType;
  pregnantOrTrying?: boolean;
  goals: Goal[];
  /** Issues she picked when starting a routine. */
  issues: Concern[];
  createdOn: string;
}

export type ProductKind = 'skincare' | 'haircare' | 'supplement';
export type RoutineTime = 'am' | 'pm' | 'both';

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
  /** When in the day she uses it, and its place in the order (1 = first). */
  time: RoutineTime;
  step: number;
  /** Ingredient tags used for clash checks, such as 'retinol'. */
  actives?: string[];
  reapplyDaily?: boolean;
  /** Not advised in pregnancy. */
  avoidInPregnancy?: boolean;
  tips: string[];
  marginPct: number;
  /** Packaging shape and colour for the drawn product picture. */
  form: 'dropper' | 'tube' | 'jar' | 'pump' | 'pills';
  color: string;
  /** Sample average rating out of 5, and how many ratings it has. */
  rating: number;
  ratingCount: number;
}

export interface PartnerChemist {
  id: string;
  name: string;
  distanceKm: number;
  stock: string[];
}

/** A prescription medicine she takes, typed in or confirmed by her from her prescription. */
export interface Medicine {
  id: string;
  name: string;
  /** For example "5 mg". */
  dose: string;
  timesPerDay: number;
  /** Tablets in one strip or pack. */
  packSize: number;
  /** Sample price of one pack, when known; unknown medicines cannot be reordered. */
  priceInr?: number;
  /** The sample medicine she picked, if any; used to find a chemist with stock. */
  sampleId?: string;
  startedOn: string;
  packOpenedOn: string;
  prescriptionId?: string;
}

export interface Prescription {
  id: string;
  fileName: string;
  /** Downscaled photo kept on her device only. */
  imageDataUrl?: string;
  uploadedOn: string;
}

/** How many doses of a medicine she marked taken on a day. */
export interface DoseLog {
  medicineId: string;
  on: string;
  taken: number;
}

/** A catalogue product on her shelf. */
export interface ShelfProduct {
  productId: string;
  /** First use; progress checks count from here. */
  startedOn: string;
  /** Latest pack; refill timing counts from here. */
  packOpenedOn: string;
}

/** Something she uses that is not in the catalogue: listed only. */
export interface CustomItem {
  id: string;
  name: string;
  kind: 'skincare' | 'supplement';
  addedOn: string;
}

export type OrderStatus = 'placed' | 'accepted' | 'out-for-delivery' | 'delivered';

export interface Order {
  id: string;
  itemType: 'product' | 'medicine';
  itemId: string;
  itemName: string;
  chemistId: string;
  placedOn: string;
  status: OrderStatus;
  priceInr: number;
  marginInr: number;
  address: string;
  /** Prescription photo sent for a pharmacist check, with her consent. */
  prescriptionShared: boolean;
  deliveredOn?: string;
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

export type Sign =
  | 'irregular-periods'
  | 'heavy-periods'
  | 'tired'
  | 'hair-fall'
  | 'new-facial-hair'
  | 'jawline-acne';

/** Optional "How have you been?" answers. An empty list means she skipped or felt fine. */
export interface CheckIn {
  on: string;
  signs: Sign[];
}

export type CarePatternId =
  | 'hair-fall-irregular-periods'
  | 'heavy-periods-tired-or-hair-fall'
  | 'jaw-acne-hormonal-signs'
  | `no-improvement:${Concern}`
  | `missed-doses:${string}`;

export interface CareFlag {
  id: CarePatternId;
  /** The Shop concern it pauses; null when none applies (then supplements pause). */
  concern: Concern | null;
  doctor: string;
  message: string;
  raisedOn: string;
  dismissed: boolean;
}

export type ReminderKind = 'refill' | 'medicine-refill' | 'progress' | 'reapply';

export interface Reminder {
  key: string;
  kind: ReminderKind;
  /** Product id, or medicine id for medicine refills. */
  itemId: string;
  message: string;
  check?: number;
  on: string;
  done?: boolean;
}
