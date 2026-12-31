export type GridValue = string | number | boolean | null;

export type GridTint = "blue" | "green" | "yellow" | "orange" | "red" | "pink" | "purple" | "teal";

export interface GridRow {
  id: string;
  [column: string]: GridValue;
}

export interface GridColumn {
  /** The key of the value in each row. */
  id: string;
  header: string;
  type?: "text" | "number" | "select" | "checkbox";
  /** For select. */
  options?: string[];
  /** For select. The color behind each option, such as { Paid: "green" }. */
  tints?: Record<string, GridTint>;
  /** In pixels. People can change it. */
  width?: number;
  /** How to show the value, such as with a currency. Editing still shows the plain value. */
  format?: (value: GridValue) => string;
  /** Returns what is wrong with a new value, or nothing. */
  validate?: (value: GridValue) => string | undefined;
  readOnly?: boolean;
}

export interface GridChange {
  row: string;
  column: string;
  before: GridValue;
  after: GridValue;
}

export interface Cell {
  row: number;
  column: number;
}
export interface Range {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export const toRange = (a: Cell, b: Cell): Range => ({
  top: Math.min(a.row, b.row),
  bottom: Math.max(a.row, b.row),
  left: Math.min(a.column, b.column),
  right: Math.max(a.column, b.column),
});

const between = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

/** The value as people type it: no currency and no thousands, but with their own decimal sign. */
export function toText(value: GridValue | undefined, locale: string) {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") return new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 15 }).format(value);
  return value;
}

export function toShown(value: GridValue | undefined, column: GridColumn, locale: string) {
  if (value === null || value === undefined || value === "") return "";
  if (column.format) return column.format(value);
  if (typeof value === "number") return new Intl.NumberFormat(locale, { maximumFractionDigits: 10 }).format(value);
  return String(value);
}

function toNumber(text: string, locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  const group = parts.find(({ type }) => type === "group")?.value ?? ",";
  const decimal = parts.find(({ type }) => type === "decimal")?.value ?? ".";
  const plain = text
    .replace(/[\s\u00a0\u202f'’]/g, "")
    .replaceAll(group, "")
    .replace(decimal, ".")
    // Copied amounts often have a currency or a percent sign.
    .replace(/^([-−]?)[^\d.\-−]+|[^\d.]+$/g, "$1")
    .replace("−", "-");
  return plain === "" ? Number.NaN : Number(plain);
}

/** Turns typed or pasted text into a value for the column, or says what is wrong. */
export function read(text: string, column: GridColumn, locale: string): { value: GridValue; problem?: string } {
  const trimmed = text.trim();
  let value: GridValue = trimmed === "" ? null : text;
  if (column.type === "checkbox") value = /^(true|yes|x|1|✓)$/i.test(trimmed);
  else if (trimmed && column.type === "number") {
    value = toNumber(trimmed, locale);
    if (!Number.isFinite(value)) return { value: null, problem: "Type a number." };
  } else if (trimmed && column.type === "select") {
    const option = column.options?.find((one) => one.toLowerCase() === trimmed.toLowerCase());
    if (!option) return { value: null, problem: `Choose ${column.options?.join(", ")}.` };
    value = option;
  }
  return { value, problem: column.validate?.(value) };
}

/** Text that spreadsheets understand: tabs between cells, a line for each row. */
export function toClipboard(rows: readonly GridRow[], columns: readonly GridColumn[], { top, bottom, left, right }: Range, locale: string) {
  return between(top, bottom)
    .map((row) =>
      between(left, right)
        .map((column) => {
          const text = toText(rows[row][columns[column].id], locale);
          return /[\t\n"]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
        })
        .join("\t"),
    )
    .join("\n");
}

export function fromClipboard(text: string) {
  const rows: string[][] = [[""]];
  let quoted = false;
  const source = text.replace(/\r\n?/g, "\n").replace(/\n$/, "");
  for (let index = 0; index < source.length; index++) {
    const sign = source[index];
    const row = rows[rows.length - 1];
    const last = row.length - 1;
    if (quoted) {
      if (sign === '"' && source[index + 1] === '"') row[last] += source[++index];
      else if (sign === '"') quoted = false;
      else row[last] += sign;
    } else if (sign === '"' && row[last] === "") quoted = true;
    else if (sign === "\t") row.push("");
    else if (sign === "\n") rows.push([""]);
    else row[last] += sign;
  }
  return rows;
}

/** Goes on with what is there: 1, 2 becomes 3, 4. Anything else repeats. */
export function goOn(values: GridValue[], count: number, backwards = false): GridValue[] {
  const list = backwards ? values.toReversed() : values;
  const numbers = list.filter((value) => typeof value === "number");
  const step = numbers.length > 1 ? numbers[1] - numbers[0] : 0;
  const isSeries = numbers.length > 1 && numbers.length === list.length && numbers.every((value, index) => !index || Math.abs(value - numbers[index - 1] - step) < 1e-9);
  return Array.from({ length: count }, (_, index) => (isSeries ? Number((numbers[numbers.length - 1] + step * (index + 1)).toPrecision(12)) : list[index % list.length]));
}

export function applyChanges(rows: readonly GridRow[], changes: readonly GridChange[], key: "before" | "after") {
  const byRow = new Map<string, GridChange[]>();
  for (const change of changes) byRow.set(change.row, [...(byRow.get(change.row) ?? []), change]);
  return rows.map((row) => {
    const own = byRow.get(row.id);
    return own ? { ...row, ...Object.fromEntries(own.map((change) => [change.column, change[key]])) } : row;
  });
}
