import { AppLogo } from "@/registry/examples/logos/app-logo";
import type { BillingPlan, NextPayment, PaymentProblem } from "@/components/presets/billing-overview";
import type { Invoice } from "@/components/presets/billing-overview-invoices";
import type { SavedCard } from "@/components/presets/card-fields";

// Sample content: a software team that pays for seats and for the runs of its agents. All amounts are in cents. The invoices are small text files.
export const plan: BillingPlan = { name: "Business", note: "Billed monthly", href: "#change-plan" };
export const next: NextPayment = {
  day: "2027-01-21",
  lines: [
    { label: "Seats", count: 12, price: 2400 },
    { label: "Runs with Claude", icon: <AppLogo app="claude" />, count: 1240, price: 4 },
    { label: "Runs with GPT", icon: <AppLogo app="openai" />, count: 460, price: 4 },
    { label: "Runs with Gemini", icon: <AppLogo app="gemini" />, count: 140, price: 4 },
  ],
};
export const card: SavedCard = { id: "sample-4417", last4: "4417", expires: "2027-08", logo: <AppLogo app="visa" /> };
export const problem: PaymentProblem = { invoice: "INV-0112", reason: "The card was declined.", retryOn: "2026-12-30", stopsOn: "2027-01-04" };
const textFile = (text: string) => `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`;
export const invoices: Invoice[] = [
  { number: "INV-0112", day: "2026-12-21", amount: 45315, status: "open" },
  { number: "INV-0111", day: "2026-11-21", amount: 45315, status: "paid" },
  { number: "INV-0110", day: "2026-10-21", amount: 41174, status: "paid" },
  { number: "INV-0109", day: "2026-09-21", amount: 41174, status: "returned" },
  { number: "INV-0108", day: "2026-08-21", amount: 34272, status: "paid" },
  { number: "INV-0107", day: "2026-07-21", amount: 34272, status: "paid" },
  { number: "INV-0106", day: "2026-06-21", amount: 34272, status: "paid" },
].map((invoice) => ({ ...invoice, file: textFile(`Invoice ${invoice.number}\n${invoice.day}\n$${(invoice.amount / 100).toFixed(2)}\n`) }) as Invoice);

// Stands in for your payment provider, which reads its own fields. A number that ends in 0002 is declined.
export async function saveCard(fields: HTMLElement): Promise<SavedCard> {
  const read = (kind: string) => fields.querySelector<HTMLInputElement>(`[autocomplete="${kind}"]`)?.value.replace(/\D/g, "") ?? "";
  const last4 = read("cc-number").slice(-4);
  const expires = read("cc-exp");
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (last4 === "0002") throw new Error("declined");
  return { id: `sample-${last4}`, last4, expires: `20${expires.slice(2)}-${expires.slice(0, 2)}` };
}

// Stands in for your server. The first card is always declined.
export async function payInvoice(invoice: string, using: SavedCard) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (using.id === card.id) throw new Error(`${invoice} was declined`);
}
