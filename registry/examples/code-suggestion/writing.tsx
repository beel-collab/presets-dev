"use client";

import { CodeSuggestion } from "@/components/presets/code-suggestion";

// Stands in for your server. It knows how the file ends, and goes on when you write the same.
async function suggest({ before, signal }: { before: string; signal: AbortSignal }) {
  await new Promise((done) => setTimeout(done, 350));
  signal.throwIfAborted();
  if (!whole.startsWith(before)) return null;
  const rest = whole.slice(before.length);
  const end = rest.indexOf("\n\n", 2);
  return end < 0 ? rest : rest.slice(0, end);
}

const start = `interface CartLine {
  price: number;
  quantity: number;
}

/** Everything in cents. Shipping is free above a sum. */
export function cartTotal(lines: CartLine[], freeFrom = 5000) {
  const goods = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const shipping`;
const next = ` = goods >= freeFrom ? 0 : 490;
  return { goods, shipping, total: goods + shipping };
}`;
const whole = `${start}${next}

export function missingForFreeShipping(goods: number, freeFrom = 5000) {
  return Math.max(freeFrom - goods, 0);
}

export function formatCents(cents: number, locale = "en-US") {
  return (cents / 100).toLocaleString(locale, { style: "currency", currency: "USD" });
}
`;

export default function CodeSuggestionWriting() {
  return <CodeSuggestion file="cart-total.ts" defaultValue={start} defaultSuggestion={{ from: start.length, to: start.length, text: next }} suggest={suggest} className="h-[24rem] max-w-3xl" />;
}
