import type { SavedCard } from "@/components/presets/card-fields";
import type { Delivery, Order } from "@/components/presets/checkout";
import type { OrderCode, OrderItem } from "@/components/presets/checkout-sums";
import { photos } from "@/registry/examples/product-page/photos";

// Sample content: a shop for things on and around a desk. Prices are in cents, with tax.
export const items: OrderItem[] = [
  { id: "lamp", name: "Task lamp", detail: "White, 60 cm", price: 8900, count: 1, most: 3, src: photos.deskLamp(168, 168) },
  { id: "cup", name: "Espresso cup", detail: "Sand", price: 1800, count: 4, most: 6, src: photos.cupSand(168, 168) },
  { id: "clock", name: "Wall clock", detail: "30 cm", price: 6900, count: 1, src: photos.clock(168, 168) },
];
export const deliveries: Delivery[] = [
  { id: "standard", name: "Standard", price: 590, from: "2026-12-30", to: "2027-01-02" },
  { id: "fast", name: "Fast", price: 1490, from: "2026-12-29", to: "2026-12-30" },
  { id: "pick-up", name: "Pick up", price: 0, from: "2026-12-27", to: "2026-12-27", pickUp: "Presets, 14 Mill Lane, Portland. Open 10 to 6." },
];

// Stands in for your payment provider, which reads its own fields. A number that ends in 0002 is declined.
export async function saveCard(fields: HTMLElement): Promise<SavedCard> {
  const read = (kind: string) => fields.querySelector<HTMLInputElement>(`[autocomplete="${kind}"]`)?.value.replace(/\D/g, "") ?? "";
  const last4 = read("cc-number").slice(-4);
  const expires = read("cc-exp");
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (last4 === "0002") throw new Error("declined");
  return { id: `sample-${last4}`, last4, expires: `20${expires.slice(2)}-${expires.slice(0, 2)}` };
}

// Stands in for your server. Yours adds up the order again before it charges the card.
export async function placeOrder(order: Order) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (order.total <= 0) throw new Error("nothing to pay");
  return { number: "1047" };
}

// Stands in for your server.
export async function checkCode(text: string): Promise<OrderCode | null> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return text.toUpperCase() === "WINTER10" ? { code: "WINTER10", percent: 10 } : null;
}
