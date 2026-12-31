import { sum, taxOn } from "@/components/presets/billing-money";

export interface SeatBill {
  /** One seat for one month or year, without tax, in the smallest unit, such as cents. */
  price: number;
  period: "month" | "year";
  /** The first day of the time that is paid, such as "2026-12-21". */
  start: string;
  /** The day of the next payment. */
  end: string;
  /** Everything else on the next bill, without tax. */
  other: { label: string; price: number }[];
  /** In hundredths of a percent, so 19% is 1900. */
  taxRate: number;
}

const dayNumber = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000;

/** The whole next bill, with tax. The tax is worked out once, on the sum. */
export function nextBill({ price, other, taxRate }: SeatBill, seats: number) {
  const before = seats * price + sum(other.map((line) => line.price));
  return before + taxOn(before, taxRate);
}

/**
 * What it costs today to go from the seats that are paid to another number.
 * More seats start today, and only the days until the next payment are charged. Fewer seats start on the next payment.
 */
export function getSeatChange(bill: SeatBill, paid: number, to: number, today: string) {
  const added = Math.max(to - paid, 0);
  const paidDays = dayNumber(bill.end) - dayNumber(bill.start);
  const daysLeft = Math.min(Math.max(dayNumber(bill.end) - dayNumber(today), 0), paidDays);
  const price = Math.round((bill.price * added * daysLeft) / paidDays);
  const tax = taxOn(price, bill.taxRate);
  return { added, price, tax, due: price + tax, then: nextBill(bill, to) };
}
