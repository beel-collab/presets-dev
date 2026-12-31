export const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0);

/** How many of the smallest unit are in one: 100 cents in a dollar, 1 in a yen. */
export const unitOf = (currency: string) => 10 ** (new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2);

/** Writes money. Amounts are whole numbers in the smallest unit, such as cents, so sums are always exact. */
export function moneyWriter(locale: string, currency: string, options?: Intl.NumberFormatOptions) {
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, ...options });
  const unit = unitOf(currency);
  return (amount: number) => money.format(amount / unit);
}

/** Writes a day such as "2026-12-21". It is the same day everywhere, whatever the time zone. */
export function dayWriter(locale: string, options: Intl.DateTimeFormatOptions = { month: "long", day: "numeric" }) {
  const writer = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  return (day: string) => writer.format(new Date(`${day.slice(0, 10)}T00:00:00Z`));
}

/** Tax on top of an amount. The rate is in hundredths of a percent, so 19% is 1900. */
export const taxOn = (amount: number, rate: number) => Math.round((amount * rate) / 10_000);
