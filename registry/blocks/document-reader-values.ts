export type ValueKind = "text" | "date" | "amount";
/** Text, a day such as "2026-12-15", or an amount in cents. null means that there is none. */
export type RawValue = string | number | null;

/** One value that was taken from a document. */
export interface DocumentValue {
  id: string;
  label: string;
  kind: ValueKind;
  value: RawValue;
  /** Values with the same group stand together. */
  group?: string;
  /** The AI is not sure, so a person has to look at it. */
  isUnsure?: boolean;
  /** Why it is not sure, or how it got to the value. */
  note?: string;
  /** Other ways to read it. The value itself has to be one of them. */
  options?: RawValue[];
  /** A person said that it is right, or corrected it. */
  isChecked?: boolean;
  /** What the AI had read, when a person changed it. */
  before?: RawValue;
}

/** Parts that have to add up to a total, by the ids of the values. */
export interface DocumentSum {
  parts: string[];
  total: string;
}

export const needsCheck = ({ isUnsure, isChecked }: DocumentValue) => Boolean(isUnsure) && !isChecked;

/** An AI can also read a day that is not one. */
export const isDay = (value: RawValue): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

export function valueWriter(locale: string, currency: string) {
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const unit = 10 ** (money.resolvedOptions().maximumFractionDigits ?? 2);
  const day = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  return (kind: ValueKind, value: RawValue) => {
    if (value === null || value === "") return "None";
    if (kind === "amount" && Number.isFinite(Number(value))) return money.format(Number(value) / unit);
    return kind === "date" && isDay(value) ? day.format(new Date(`${value}T00:00:00Z`)) : String(value);
  };
}

/** Adds up the parts. Undefined when one of the values is missing. `id` and `instead` try another value. */
export function checkSum({ parts, total }: DocumentSum, values: DocumentValue[], id?: string, instead?: RawValue) {
  const amount = (one: string) => (one === id ? instead : values.find((value) => value.id === one)?.value);
  const [amounts, end] = [parts.map(amount), amount(total)];
  if (typeof end !== "number" || !amounts.every((one): one is number => typeof one === "number")) return;
  const added = amounts.reduce((sum, one) => sum + one, 0);
  return { amounts, added, total: end, fits: added === end };
}
