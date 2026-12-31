"use client";

import type { OrderItem } from "@/components/presets/checkout-sums";
import { type AddAnswer, ProductPage } from "@/components/presets/product-page";
import { delivery, shop } from "./sample";

// Stands in for your server. It takes a moment, and remembers the cart until the page loads again.
const cart = new Map<string, number>();
async function add(item: OrderItem): Promise<AddAnswer> {
  await new Promise((resolve) => setTimeout(resolve, 700));
  const now = cart.get(item.id) ?? 0;
  const left = (item.most ?? Infinity) - now;
  if (item.count > left) return { left };
  cart.set(item.id, now + item.count);
  return { inCart: now + item.count };
}

export default function ProductPageBasic() {
  return <ProductPage checkoutHref="#checkout" product={shop[0]} delivery={delivery} onAdd={add} />;
}
