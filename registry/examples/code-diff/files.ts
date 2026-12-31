export const before = `import { getRate } from "./rates";
import type { Order } from "./types";

/** The price of an order, with tax. */
export function getTotal(order: Order) {
  let total = 0;
  for (const item of order.items) {
    total = total + item.price * item.count;
  }
  return total * 1.19;
}

export function getItemCount(order: Order) {
  return order.items.reduce((sum, item) => sum + item.count, 0);
}

export function isLarge(order: Order) {
  return getItemCount(order) > 50;
}

export function getDiscount(order: Order) {
  if (isLarge(order)) return 0.1;
  if (order.customer.isNew) return 0.05;
  return 0;
}

export function getShipping(order: Order) {
  const rate = getRate(order.country);
  return rate * order.weight;
}
`;

export const after = `import { getRate } from "./rates";
import { getTax } from "./tax";
import type { Order } from "./types";

/** The price of an order, with the tax of its country. */
export function getTotal(order: Order) {
  let total = 0;
  for (const item of order.items) {
    total = total + item.price * item.count;
  }
  return total * (1 + getTax(order.country));
}

export function getItemCount(order: Order) {
  return order.items.reduce((sum, item) => sum + item.count, 0);
}

export function isLarge(order: Order) {
  return getItemCount(order) > 50;
}

export function getDiscount(order: Order) {
  if (isLarge(order)) return 0.1;
  if (order.customer.isNew) return 0.05;
  return 0;
}

export function getShipping(order: Order) {
  if (getTotal(order) > 100) return 0;
  const rate = getRate(order.country);
  return rate * order.weight;
}
`;
