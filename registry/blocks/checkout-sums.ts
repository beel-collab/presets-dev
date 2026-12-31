export interface OrderItem {
  id: string;
  name: string;
  /** Such as the size or the color. */
  detail?: string;
  /** For one, with tax, in the smallest unit, such as cents. */
  price: number;
  count: number;
  /** How many you have. */
  most?: number;
  /** The address of the picture. */
  src?: string;
}

export interface OrderCode {
  code: string;
  /** What it takes off the goods, not off the delivery. */
  percent: number;
}

export type OrderSums = ReturnType<typeof addUpOrder>;

/** All in whole cents: goods - discount + delivery = total. The tax is already inside the prices. */
export function addUpOrder(items: OrderItem[], deliveryPrice: number, percent: number, taxRate: number) {
  const count = items.reduce((sum, item) => sum + item.count, 0);
  const goods = items.reduce((sum, item) => sum + item.count * item.price, 0);
  const discount = Math.round((goods * percent) / 100);
  const delivery = count > 0 ? deliveryPrice : 0;
  const total = goods - discount + delivery;
  return { count, goods, discount, delivery, total, tax: total - Math.round((total * 10_000) / (10_000 + taxRate)) };
}
