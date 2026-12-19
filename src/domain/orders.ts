import type { Order, OrderStatus, PartnerChemist, Product } from './types.ts';

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  placed: 'accepted',
  accepted: 'out-for-delivery',
  'out-for-delivery': 'delivered',
  delivered: null,
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  placed: 'Placed',
  accepted: 'Accepted by chemist',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
};

export function placeOrder(
  id: string,
  product: Product,
  chemist: PartnerChemist,
  address: string,
  today: string,
): Order {
  return {
    id,
    productId: product.id,
    chemistId: chemist.id,
    placedOn: today,
    status: 'placed',
    priceInr: product.priceInr,
    marginInr: Math.round((product.priceInr * product.marginPct) / 100),
    address,
  };
}

/** Moves an Order one step on (simulated chemist). Delivered Orders stay delivered. */
export function advanceOrder(order: Order, today: string): Order {
  const next = NEXT_STATUS[order.status];
  if (!next) return order;
  return next === 'delivered' ? { ...order, status: next, deliveredOn: today } : { ...order, status: next };
}

/** Exactly what the Partner chemist receives. Never her quiz answers, routine or Care flags. */
export interface ChemistOrderPayload {
  orderId: string;
  customerName: string;
  address: string;
  items: { name: string; quantity: number; priceInr: number }[];
}

export function chemistPayload(order: Order, product: Product, customerName: string): ChemistOrderPayload {
  return {
    orderId: order.id,
    customerName,
    address: order.address,
    items: [{ name: product.name, quantity: 1, priceInr: order.priceInr }],
  };
}
