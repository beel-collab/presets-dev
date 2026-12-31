export type PivotRow = Record<string, string | number>;

export interface PivotField {
  /** The key in the rows. People see it too. */
  name: string;
  /** The order of its values, such as the seasons of a year. Without it they are sorted by name. */
  order?: string[];
  /** Says that it is a number, and how to write it. Numbers cannot be rows or columns. */
  number?: Intl.NumberFormatOptions;
}

export interface PivotValue {
  name: string;
  /** Gets all rows behind one cell. Totals get all their rows too, so an average is right everywhere. */
  of: (rows: PivotRow[]) => number;
  format?: Intl.NumberFormatOptions;
}

export interface PivotLayout {
  rows: string[];
  columns: string[];
  values: string[];
}

export interface PivotNode {
  id: string;
  name: string;
  /** The values of the groups it is in, and its own. */
  path: string[];
  /** All rows of this group. */
  rows: PivotRow[];
  /** The same rows, split by column. */
  byColumn: Map<string, PivotRow[]>;
  children: PivotNode[];
}

/** One column of numbers. key is undefined for the total. */
export interface PivotLeaf {
  id: string;
  key?: string;
  value: PivotValue;
}

export interface PivotSort {
  /** The id of a column of numbers, or "name". */
  by: string;
  down: boolean;
}

export const sumOf = (rows: PivotRow[], name: string) => Number(rows.reduce((sum, row) => sum + (Number(row[name]) || 0), 0).toPrecision(12));

const splitter = "\u001f";
/** The values of a column that is made of several fields, the outer one first. */
export const partsOf = (key: string) => key.split(splitter);
const names = new Intl.Collator("en", { numeric: true });

function groupBy(rows: PivotRow[], keyOf: (row: PivotRow) => string) {
  const groups = new Map<string, PivotRow[]>();
  for (const row of rows) {
    const key = keyOf(row);
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return groups;
}

const read = (row: PivotRow, name: string) => String(row[name] ?? "None");
const columnKey = (row: PivotRow, columns: string[]) => columns.map((name) => read(row, name)).join(splitter);

/** Compares two values of a field: by its own order when it has one, and then by name. */
function compareIn(field: PivotField | undefined, a: string, b: string) {
  const place = (value: string) => {
    const found = field?.order?.indexOf(value) ?? -1;
    return found < 0 ? Infinity : found;
  };
  const [first, second] = [place(a), place(b)];
  return first === second ? names.compare(a, b) : first - second;
}

/** The number in one cell, or null when there is nothing to count. */
export function measure(node: PivotNode, { key, value }: PivotLeaf) {
  const rows = key === undefined ? node.rows : node.byColumn.get(key);
  const result = rows?.length ? value.of(rows) : NaN;
  return Number.isFinite(result) ? result : null;
}

export function getColumns(rows: PivotRow[], columns: string[], fields: PivotField[]) {
  if (columns.length === 0) return [];
  const found = new Map(rows.map((row) => [columnKey(row, columns), row]));
  return [...found.keys()].sort((a, b) => {
    const [first, second] = [found.get(a)!, found.get(b)!];
    for (const name of columns) {
      const order = compareIn(fields.find((field) => field.name === name), read(first, name), read(second, name));
      if (order) return order;
    }
    return 0;
  });
}

/** Turns the rows into groups in groups. The root is the total of everything. */
export function buildPivot(rows: PivotRow[], layout: PivotLayout, fields: PivotField[], sort: PivotSort, leaves: PivotLeaf[]): PivotNode {
  const leaf = leaves.find(({ id }) => id === sort.by);
  const way = sort.down ? -1 : 1;

  function build(own: PivotRow[], path: string[]): PivotNode {
    const name = layout.rows[path.length];
    const node: PivotNode = {
      id: JSON.stringify(path),
      name: path.at(-1) ?? "Total",
      path,
      rows: own,
      byColumn: layout.columns.length ? groupBy(own, (row) => columnKey(row, layout.columns)) : new Map(),
      children: name === undefined ? [] : [...groupBy(own, (row) => read(row, name))].map(([value, group]) => build(group, [...path, value])),
    };
    const field = fields.find((one) => one.name === name);
    const numbers = new Map(leaf && node.children.map((child) => [child, measure(child, leaf)]));
    node.children.sort((a, b) => {
      const byName = compareIn(field, a.name, b.name);
      if (!leaf) return byName * (sort.by === "name" ? way : 1);
      const [first, second] = [numbers.get(a) ?? null, numbers.get(b) ?? null];
      // Groups without a number stay at the end, whichever way it is sorted.
      if (first === null || second === null) return Number(first === null) - Number(second === null) || byName;
      return (first - second) * way || byName;
    });
    return node;
  }
  return build(rows, []);
}

/** The groups people can see, from top to bottom. */
export function flatten(node: PivotNode, folded: Set<string>): PivotNode[] {
  return node.children.flatMap((child) => [child, ...(folded.has(child.id) ? [] : flatten(child, folded))]);
}
