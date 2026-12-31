export interface WalletEntry {
  id: string;
  /** The day it started, such as "2026-12-23". */
  day: string;
  /** Who paid you, or whom you paid. */
  name: string;
  note?: string;
  /** In the smallest unit, such as cents. Money that goes out is below zero. */
  amount: number;
  /** "pending" is still on its way. "back" did not happen: it failed, or people stopped it. */
  status: "done" | "pending" | "back";
  /** The day on which pending money is there. */
  by?: string;
}

export interface PayMethod {
  id: string;
  name: string;
  kind: "card" | "account";
  last4: string;
  /** How many work days money takes. 0 is at once. */
  days: number;
  /** What adding money costs, in hundredths of a percent, so 1.5% is 150. */
  fee: number;
}

const add = (entries: WalletEntry[]) => entries.reduce((sum, { amount }) => sum + amount, 0);

/**
 * What people can use right now. Money that is on its way out is taken off at once.
 * Money that is on its way in does not count before it is there.
 */
export function getBalance(opening: number, entries: WalletEntry[]) {
  const pending = entries.filter(({ status }) => status === "pending");
  const coming = pending.filter(({ amount }) => amount > 0);
  const going = -add(pending.filter(({ amount }) => amount < 0));
  return {
    use: opening + add(entries.filter(({ status }) => status === "done")) - going,
    going,
    coming: add(coming),
    /** The day on which all of it is there. */
    comingBy: coming.reduce((last, { by = "" }) => (by > last ? by : last), ""),
  };
}

/** What was in the wallet at the end of a day, without anything that was still on its way. */
export const balanceOn = (day: string, opening: number, entries: WalletEntry[]) => opening + add(entries.filter((entry) => entry.status === "done" && entry.day <= day));

export const feeOn = (amount: number, { fee }: PayMethod) => Math.round((amount * fee) / 10_000);

/** Some work days later. Saturdays and Sundays do not count. */
export function addWorkDays(day: string, count: number) {
  const date = new Date(`${day}T00:00:00Z`);
  for (let left = count; left > 0; ) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (date.getUTCDay() % 6 !== 0) left--;
  }
  return date.toISOString().slice(0, 10);
}
