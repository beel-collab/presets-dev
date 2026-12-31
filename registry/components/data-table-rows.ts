import type { ReactNode } from "react";
import type { FilterOption } from "@/components/presets/filter-bar";
import { type Filter, matchesFilters } from "@/components/presets/filter-match";

export type DataValue = string | number | Date | null | undefined;

export interface DataColumn<Row> {
  /** Also the key of the value in the row, when there is no `value`. */
  id: string;
  header: string;
  /** How it sorts, filters and lines up. "actions" is for the buttons of a row: they stay at the right and have no menu. */
  type?: "text" | "number" | "date" | "options" | "actions";
  /** What it sorts, filters and groups by. A date is "YYYY-MM-DD", or a Date, which counts as its day in UTC. */
  value?: (row: Row) => DataValue;
  /** What people see. Without it, the value. */
  cell?: (row: Row) => ReactNode;
  /** For type "options", in the order to sort and group them. Without it, all values in the rows. */
  options?: FilterOption[];
  /** Written after the number in a filter, such as "kg". */
  unit?: string;
  /** In pixels, at the start. */
  width?: number;
  /** More words the search finds the row by, such as an email that only `cell` shows. */
  search?: (row: Row) => string;
}

/** Everything people can change. Save it to bring their view back later. */
export interface TableView {
  sort?: { column: string; descending?: boolean };
  filters?: Filter[];
  /** What people typed in the search. */
  query?: string;
  /** The id of a column of type "options". */
  groupBy?: string;
  /** Ids of columns. */
  hidden?: string[];
  left?: string[];
  right?: string[];
  /** Pixels by column id. */
  widths?: Record<string, number>;
}

export interface Group<Row> {
  value: string;
  label: string;
  icon?: ReactNode;
  rows: Row[];
  isOpen: boolean;
}

/** One line in the list: a row or the title of a group. */
export type Entry<Row> = { key: string; top: number; height: number } & ({ row: Row; group?: undefined } | { group: Group<Row>; row?: undefined });

export type ShownColumn<Row> = DataColumn<Row> & {
  pin?: "left" | "right";
  /** Sits next to the columns that scroll. */
  isEdge: boolean;
  /** Names the row. */
  isTitle: boolean;
  /** On a phone: the title and the actions, the options at the right of the title, or a value with its name. */
  place: "first" | "second" | "fact";
};

export const checkWidth = 44;
export const groupHeight = 40;

/** A Date becomes "YYYY-MM-DD", so sorting, filters and groups work the same way for both. */
export function valueOf<Row>(column: DataColumn<Row>, row: Row): string | number | null | undefined {
  const value = column.value ? column.value(row) : ((row as Record<string, unknown>)[column.id] as DataValue);
  if (!(value instanceof Date)) return value;
  return Number.isNaN(value.getTime()) ? undefined : value.toISOString().slice(0, 10);
}
const isEmpty = (value: DataValue) => value === undefined || value === null || value === "";

export function optionsOf<Row>(column: DataColumn<Row>, rows: Row[], locale: string): FilterOption[] {
  if (column.options) return column.options;
  const values = new Set(rows.map((row) => valueOf(column, row)).filter((value) => !isEmpty(value)).map(String));
  return [...values].sort(new Intl.Collator(locale, { numeric: true }).compare).map((value) => ({ value, label: value }));
}

export function filterRows<Row>(rows: Row[], columns: DataColumn<Row>[], filters: Filter[]) {
  if (!filters.length) return rows;
  const byId = new Map(columns.map((column) => [column.id, column]));
  return rows.filter((row) =>
    matchesFilters(filters, (id) => {
      const column = byId.get(id);
      return column && valueOf(column, row);
    }),
  );
}

export function write(value: ReturnType<typeof valueOf>, { type, options }: Pick<DataColumn<never>, "type" | "options">, locale: string) {
  if (value === undefined || value === null || value === "") return "";
  if (type === "number") return new Intl.NumberFormat(locale).format(Number(value));
  if (type === "date") {
    const day = new Date(`${String(value).slice(0, 10)}T00:00Z`);
    // Something that is not a day shows as it is. One bad row must not break the table.
    return Number.isNaN(day.getTime()) ? String(value) : new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(day);
  }
  return options?.find((option) => option.value === String(value))?.label ?? String(value);
}

/** The rows that have all the words somewhere in what people see. */
export function searchRows<Row>(rows: Row[], columns: DataColumn<Row>[], query: string, locale: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return rows;
  const seen = columns.filter(({ type }) => type !== "actions");
  return rows.filter((row) => {
    const text = seen.map((column) => `${write(valueOf(column, row), column, locale)} ${column.search?.(row) ?? ""}`).join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function sortRows<Row>(rows: Row[], column: DataColumn<Row> | undefined, descending: boolean, locale: string) {
  if (!column) return rows;
  const { compare } = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  const places = column.options && new Map(column.options.map(({ value }, index) => [value, index]));
  return rows
    .map((row) => {
      const value = valueOf(column, row);
      return { row, value: places?.get(String(value)) ?? value };
    })
    .sort(({ value: a }, { value: b }) => {
      // Rows without a value stay at the end, both ways around.
      if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
      const order = typeof a === "number" && typeof b === "number" ? a - b : compare(String(a), String(b));
      return descending ? -order : order;
    })
    .map(({ row }) => row);
}

export function groupRows<Row>(rows: Row[], column: DataColumn<Row>, options: FilterOption[], descending: boolean, closed: ReadonlySet<string>): Group<Row>[] {
  const found = new Map<string, Row[]>();
  for (const row of rows) {
    const value = String(valueOf(column, row) ?? "");
    const group = found.get(value);
    if (group) group.push(row);
    else found.set(value, [row]);
  }
  const known = new Set(options.map(({ value }) => value));
  const order = [...options, ...[...found.keys()].filter((value) => value && !known.has(value)).map((value): FilterOption => ({ value, label: value }))];
  if (descending) order.reverse();
  return [...order, { value: "", label: `No ${column.header.toLowerCase()}` } as FilterOption].flatMap(({ value, label, icon }) => {
    const inside = found.get(value);
    return inside ? [{ value, label, icon, rows: inside, isOpen: !closed.has(value) }] : [];
  });
}

/** Puts rows and group titles under each other, with the place of each one. */
export function layOut<Row extends { id: string }>(rows: Row[], groups: Group<Row>[] | undefined, rowHeight: number) {
  const entries: Entry<Row>[] = [];
  let top = 0;
  const addRow = (row: Row) => {
    entries.push({ key: `row ${row.id}`, top, height: rowHeight, row });
    top += rowHeight;
  };
  if (!groups) rows.forEach(addRow);
  for (const group of groups ?? []) {
    entries.push({ key: `group ${group.value}`, top, height: groupHeight, group });
    top += groupHeight;
    if (group.isOpen) group.rows.forEach(addRow);
  }
  return { entries, height: top };
}

/** The entry at this height, found by halving. */
function entryAt<Row>(entries: Entry<Row>[], top: number) {
  let [low, high] = [0, entries.length - 1];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (entries[middle].top <= top) low = middle;
    else high = middle - 1;
  }
  return low;
}

/** The numbers of the entries that are in the page: what people see, a few around it, and `stop`. */
export function drawnEntries<Row>(entries: Entry<Row>[], top: number, height: number, stop: number) {
  if (!entries.length) return [];
  if (entries.length <= 60) return entries.map((_, index) => index);
  const first = entryAt(entries, top);
  const last = Math.min(entryAt(entries, top + height) + 8, entries.length - 1);
  // The row with the focus stays, so scrolling it away does not lose the focus.
  const drawn = new Set([stop]);
  // The title of the group people are in stays at the top.
  let title = first;
  while (title && !entries[title].group) title--;
  if (entries[title].group) drawn.add(title);
  for (let index = Math.max(first - 8, 0); index <= last; index++) drawn.add(index);
  return [...drawn].sort((a, b) => a - b);
}

/** On a phone every row is a small card: the title with the options at its right, and the other values below, beside each other. This is the width of each of those, in percent, with three in a line when nobody is left alone. */
export function factWidths<Row>(columns: ShownColumn<Row>[]) {
  const facts = columns.filter(({ place }) => place === "fact");
  const perLine = facts.length % 3 ? 2 : 3;
  // Here a number starts at the left like the rest, so it needs no room for the button of its column.
  const roomOf = ({ width = 160, type }: ShownColumn<Row>) => (type === "number" ? width - 20 : width);
  return facts.map((fact, index) => {
    if (perLine === 2) return 50;
    const start = index - (index % 3);
    return (roomOf(fact) / facts.slice(start, start + 3).reduce((sum, other) => sum + roomOf(other), 0)) * 100;
  });
}
export function narrowHeight<Row>(columns: ShownColumn<Row>[], rowHeight: number) {
  const facts = columns.filter(({ place }) => place === "fact").length;
  return rowHeight + 4 + Math.ceil(facts / (facts % 3 ? 2 : 3)) * 46;
}

export function showColumns<Row>(columns: DataColumn<Row>[], { hidden = [], left = [], right = [] }: TableView, canPin: boolean, isNarrow: boolean): ShownColumn<Row>[] {
  // The first column says what the row is, so it always shows.
  const seen = columns.filter(({ id }, index) => !index || !hidden.includes(id));
  const pick = (ids: string[], pin: "left" | "right") => ids.flatMap((id) => seen.filter((column) => column.id === id && column.type !== "actions").map((column) => ({ ...column, pin })));
  const [start, end] = canPin ? [pick(left, "left"), pick(right, "right")] : [[], []];
  const taken = new Set([...start, ...end].map(({ id }) => id));
  const actions = seen.filter(({ type }) => type === "actions").map((column) => ({ ...column, pin: "right" as const }));
  const middle = seen.filter(({ id, type }) => type !== "actions" && !taken.has(id));
  const second = isNarrow && middle[1]?.type === "options" ? middle[1].id : undefined;
  // The options take the place of the actions at the right of the title. The actions then go to the end of the values.
  const order = isNarrow && !(second && middle.length > 2) ? [...middle.slice(0, 1), ...middle.filter(({ id }) => id === second), ...actions, ...middle.slice(1).filter(({ id }) => id !== second)] : [...start, ...middle, ...end, ...actions];
  return order.map((column, index) => ({
    ...column,
    place: column.type === "actions" || column.id === columns[0].id ? "first" : column.id === second ? "second" : "fact",
    isTitle: column.id === columns[0].id,
    isEdge: ("pin" in column && column.pin === "left" && index === start.length - 1) || index === start.length + middle.length,
  }));
}

/** How far each pinned column is from its side, as variables for the cells. */
export function pinPlaces<Row>(columns: ShownColumn<Row>[], widths: number[], before: number) {
  const style: Record<string, string> = {};
  let [left, right] = [before, 0];
  columns.forEach(({ pin }, index) => {
    if (pin !== "left") return;
    style[`--pin-${index}`] = `${left}px`;
    left += widths[index];
  });
  for (let index = columns.length - 1; columns[index]?.pin === "right"; index--) {
    style[`--pin-${index}`] = `${right}px`;
    right += widths[index];
  }
  return { style, left, right };
}

/** Room that is left goes to the columns people did not resize. */
export function fitWidths<Row>(columns: DataColumn<Row>[], widths: Record<string, number>, room: number) {
  // Numbers stand at the end of their column, so they get some room before the next one.
  const fitted = columns.map(({ id, type, width = 160 }) => widths[id] ?? (type === "number" ? width + 24 : width));
  const extra = room - fitted.reduce((sum, width) => sum + width, 0);
  if (extra <= 0) return fitted;
  let growing = columns.flatMap(({ id, type }, index) => (type === "actions" || id in widths ? [] : [index]));
  if (!growing.length) growing = [columns.findLastIndex(({ type }) => type !== "actions")];
  const sum = growing.reduce((total, index) => total + fitted[index], 0);
  let left = extra;
  for (const index of growing) {
    const share = index === growing.at(-1) ? left : Math.floor((extra * fitted[index]) / sum);
    fitted[index] += share;
    left -= share;
  }
  return fitted;
}
