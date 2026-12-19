import { MEDICINE_MARGIN_PCT } from './catalogue.ts';
import type { Medicine, Order, OrderStatus, PartnerChemist, Product } from './types.ts';

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  placed: 'accepted',
  accepted: 'out-for-delivery',
  'out-for-delivery': 'delivered',
  delivered: null,
};

export const STATUS_STEPS: OrderStatus[] = ['placed', 'accepted', 'out-for-delivery', 'delivered'];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  placed: 'Placed',
  accepted: 'Accepted',
  'out-for-delivery': 'On the way',
  delivered: 'Delivered',
};

export function orderProduct(id: string, product: Product, chemist: PartnerChemist, address: string, today: string): Order {
  return {
    id,
    itemType: 'product',
    itemId: product.id,
    itemName: product.name,
    chemistId: chemist.id,
    placedOn: today,
    status: 'placed',
    priceInr: product.priceInr,
    marginInr: Math.round((product.priceInr * product.marginPct) / 100),
    address,
    prescriptionShared: false,
  };
}

/**
 * A prescription medicine can only be ordered with her consent to share the prescription
 * for a pharmacist check, and only when its price is known (a sample medicine).
 */
export function orderMedicine(
  id: string,
  medicine: Medicine,
  chemist: PartnerChemist,
  address: string,
  today: string,
  consentToShare: boolean,
): Order | null {
  if (!consentToShare || !medicine.prescriptionId || medicine.priceInr === undefined) return null;
  return {
    id,
    itemType: 'medicine',
    itemId: medicine.id,
    itemName: `${medicine.name} ${medicine.dose}`,
    chemistId: chemist.id,
    placedOn: today,
    status: 'placed',
    priceInr: medicine.priceInr,
    marginInr: Math.round((medicine.priceInr * MEDICINE_MARGIN_PCT) / 100),
    address,
    prescriptionShared: true,
  };
}

/** Moves an Order one step on (simulated chemist). Delivered Orders stay delivered. */
export function advanceOrder(order: Order, today: string): Order {
  const next = NEXT_STATUS[order.status];
  if (!next) return order;
  return next === 'delivered' ? { ...order, status: next, deliveredOn: today } : { ...order, status: next };
}

/** Exactly what the Partner chemist receives. Never her check-ins, shelf, doses or Care flags. */
export interface ChemistOrderPayload {
  orderId: string;
  customerName: string;
  address: string;
  items: { name: string; quantity: number; priceInr: number }[];
  prescriptionAttached: boolean;
}

export function chemistPayload(order: Order, customerName: string): ChemistOrderPayload {
  return {
    orderId: order.id,
    customerName,
    address: order.address,
    items: [{ name: order.itemName, quantity: 1, priceInr: order.priceInr }],
    prescriptionAttached: order.prescriptionShared,
  };
}
