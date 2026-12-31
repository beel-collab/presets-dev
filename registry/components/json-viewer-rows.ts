export type Path = (string | number)[];

/** One line on the screen. */
export interface Row {
  id: string;
  path: Path;
  value: unknown;
  level: number;
  position: number;
  siblings: number;
  /** In a list the names are only numbers. */
  isInList: boolean;
  /** Objects, lists and long text. */
  canOpen: boolean;
  isOpen: boolean;
  /** The line for a part of a long list that is not shown yet. `next` is the first line it brings. */
  more?: { parent: string; page: number; count: number; hidden: number; next: string };
}

export const idOf = (path: Path) => JSON.stringify(path);
export const isGroup = (value: unknown): value is object => typeof value === "object" && value !== null;

/** The path as people write it in JavaScript: items[0].name */
export function writePath(path: Path) {
  return path.reduce<string>((text, key) => {
    if (typeof key === "number") return `${text}[${key}]`;
    if (!/^[A-Za-z_$][\w$]*$/.test(key)) return `${text}[${JSON.stringify(key)}]`;
    return text ? `${text}.${key}` : key;
  }, "");
}

const entriesOf = (value: object): [string | number, unknown][] =>
  Array.isArray(value) ? value.map((item, index) => [index, item]) : Object.entries(value);

interface Options {
  open: Record<string, boolean>;
  /** The parts of long lists that are shown. At first only part 0. */
  pages: Record<string, number[]>;
  defaultDepth: number;
  pageSize: number;
}

/** Everything that is open, from top to bottom. */
export function listRows(data: unknown, { open, pages, defaultDepth, pageSize }: Options) {
  const rows: Row[] = [];
  function add(path: Path, value: unknown, position: number, siblings: number, isInList: boolean) {
    const id = idOf(path);
    const level = Math.max(path.length, 1);
    const isFull = isGroup(value) && Object.keys(value).length > 0;
    const isLong = typeof value === "string" && (value.length > 60 || value.includes("\n"));
    const isOpen = open[id] ?? (isFull && level < defaultDepth + 1);
    rows.push({ id, path, value, level, position, siblings, isInList, canOpen: isFull || isLong, isOpen: (isFull || isLong) && isOpen });
    if (isFull && isOpen) addAll(path, value);
  }
  function addAll(path: Path, group: object) {
    const entries = entriesOf(group);
    const parent = idOf(path);
    const shown = pages[parent] ?? [0];
    for (let page = 0; page * pageSize < entries.length; page++) {
      const start = page * pageSize;
      if (shown.includes(page)) {
        entries
          .slice(start, start + pageSize)
          .forEach(([key, value], index) => add([...path, key], value, start + index + 1, entries.length, Array.isArray(group)));
        continue;
      }
      // One line for all hidden parts up to the next one that is shown.
      const next = Math.min(...shown.filter((other) => other > page), Math.ceil(entries.length / pageSize));
      const hidden = Math.min(next * pageSize, entries.length) - start;
      rows.push({
        id: `${parent} ${page}`,
        path: [...path, "more"],
        value: undefined,
        level: path.length + 1,
        position: start + 1,
        siblings: entries.length,
        isInList: false,
        canOpen: false,
        isOpen: false,
        more: { parent, page, count: Math.min(pageSize, hidden), hidden, next: idOf([...path, entries[start][0]]) },
      });
      page = next - 1;
    }
  }
  if (isGroup(data)) addAll([], data);
  else add([], data, 1, 1, false);
  return rows;
}

/** How many levels Open all opens. It stops before there are so many lines that the page gets slow. */
export function depthOfAll(data: unknown, options: Omit<Options, "open" | "defaultDepth">) {
  let last = 0;
  for (let depth = 0; ; depth++) {
    const count = listRows(data, { ...options, open: {}, defaultDepth: depth }).length;
    if (count === last) return depth;
    if (count > 2000) return Math.max(depth - 1, 1);
    last = count;
  }
}

/** Where a name or a value has these words. Stops at 1000, which nobody steps through. */
export function findMatches(data: unknown, query: string) {
  const found: Path[] = [];
  const wanted = query.toLowerCase();
  function look(value: unknown, path: Path, isInList: boolean) {
    if (found.length >= 1000) return;
    const name = isInList ? "" : String(path[path.length - 1] ?? "");
    if (name.toLowerCase().includes(wanted) || (!isGroup(value) && String(value).toLowerCase().includes(wanted))) found.push(path);
    if (isGroup(value)) for (const [key, item] of entriesOf(value)) look(item, [...path, key], Array.isArray(value));
  }
  if (wanted) look(data, [], false);
  return found;
}

function short(value: unknown) {
  if (Array.isArray(value)) return `[${value.length}]`;
  if (isGroup(value)) return "{…}";
  return typeof value === "string" ? `"${value.length > 24 ? `${value.slice(0, 24)}…` : value}"` : String(value);
}

/** A closed group shows a bit of what is inside, so people often do not need to open it. */
export function summarize(group: object, isOpen: boolean) {
  const entries = entriesOf(group);
  const isList = Array.isArray(group);
  const count = `${entries.length} ${isList ? "item" : "field"}${entries.length === 1 ? "" : "s"}`;
  if (isOpen) return count;
  const inside = entries.slice(0, 4).map(([key, value]) => (isList ? short(value) : `${key}: ${short(value)}`));
  if (entries.length > 4) inside.push("…");
  if (isList) return entries.length ? `${count} [${inside.join(", ")}]` : "[ ]";
  return entries.length ? `{ ${inside.join(", ")} }` : "{ }";
}
