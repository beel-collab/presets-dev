import { taxOn } from "@/components/presets/billing-money";

export interface Customer {
  name: string;
  email: string;
  /** Street and town, on separate lines. */
  address: string;
}

export interface InvoiceLine {
  id: string;
  text: string;
  /** Can have two numbers after the point, such as 1.5 hours. */
  quantity: number | null;
  /** For one, without tax, in the smallest unit, such as cents. Below zero for a discount. */
  price: number | null;
}

export interface Invoice {
  id: string;
  /** Given when it is sent. A draft has none, so there are no gaps when drafts are deleted. */
  number?: number;
  customer: Customer;
  lines: InvoiceLine[];
  /** In hundredths of a percent, so 8.25% is 825. */
  taxRate: number;
  /** Days are year, month and day, such as "2026-12-21". */
  due: string;
  sent?: string;
  paid?: string;
  /** The days a reminder went out, oldest first. */
  reminders: string[];
  note: string;
}

/** Whole hundredths times whole cents, so nothing is lost before the one rounding at the end. */
export function lineTotal({ quantity, price }: Pick<InvoiceLine, "quantity" | "price">) {
  return Math.round((Math.round((quantity ?? 0) * 100) * (price ?? 0)) / 100);
}

/** Every amount comes from the lines: goods + tax = total. Each line is rounded once, and the tax once for all of them. */
export function addUp({ lines, taxRate }: Pick<Invoice, "lines" | "taxRate">) {
  const goods = lines.reduce((sum, line) => sum + lineTotal(line), 0);
  const tax = taxOn(goods, taxRate);
  return { goods, tax, total: goods + tax };
}

/** Whole days from one day to another. Below zero when the second one is earlier. */
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

export type Status = "late" | "draft" | "waiting" | "paid";

export function statusOf({ sent, paid, due }: Invoice, today: string): Status {
  if (paid) return "paid";
  if (!sent) return "draft";
  return due < today ? "late" : "waiting";
}

export const isBlankLine = ({ text, price }: InvoiceLine) => !text.trim() && price === null;

/** A new invoice nobody typed anything in yet. */
export const isBlank = ({ customer, lines, note, sent }: Invoice) =>
  !sent && !note && !customer.name && !customer.email && !customer.address && lines.every(isBlankLine);

/** What has to be fixed before it can be sent. */
export function findProblems(invoice: Invoice, today: string) {
  const { customer, lines, due } = invoice;
  const filled = lines.filter((line) => !isBlankLine(line));
  const badLine = filled.find(({ text, quantity, price }) => !text.trim() || !quantity || price === null) ?? (filled.length ? undefined : lines[0]);
  return {
    name: customer.name.trim() ? undefined : "Enter who gets it.",
    email: /^\S+@\S+\.\S+$/.test(customer.email.trim()) ? undefined : "Enter an email address, such as anna@lumen.example.",
    due: !due ? "Choose a day." : due < today ? "Choose today or later." : undefined,
    line: badLine && { id: badLine.id, text: "Each line needs a text, a quantity and a price." },
    total: !badLine && addUp(invoice).total <= 0 ? "The total has to be more than zero." : undefined,
  };
}

/** Sending needs lines without the empty ones. */
export const withoutBlankLines = (lines: InvoiceLine[]) => lines.filter((line) => !isBlankLine(line));
