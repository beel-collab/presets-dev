"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Checkbox } from "@/components/presets/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

export interface NestedRow {
  id: string;
  children?: NestedRow[];
  /** Its children come later, from loadChildren. */
  hasChildren?: boolean;
}

export interface NestedColumn<Row> {
  id: string;
  header: string;
  /** What the cell shows. The first column also gets the arrow and the space for the level. */
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable. Rows stay under their parent. */
  sortBy?: (row: Row) => string | number;
  /** Use end for numbers. */
  align?: "start" | "end";
  /** For the name and all cells of the column, such as "max-sm:hidden" to leave it out on a phone. */
  className?: string;
}

export interface NestedTableProps<Row extends NestedRow> {
  /** What the table lists, such as "Costs". Screen readers say it. */
  label: string;
  columns: NestedColumn<Row>[];
  rows: Row[];
  /** What to call a row, for its arrow and checkbox. */
  getName: (row: Row) => string;
  /** The ids of the open rows at the start. */
  defaultExpanded?: string[];
  /** Adds checkboxes. A row with children stands for all of them. */
  selectable?: boolean;
  /** The ids of the chosen rows that have no children of their own. */
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  /** Gets the children of a row with hasChildren, the first time it opens. */
  loadChildren?: (row: Row) => Promise<Row[]>;
  className?: string;
}

interface Line<Row> {
  row: Row;
  level: number;
  position: number;
  siblings: number;
  parent?: string;
  isParent: boolean;
  isOpen: boolean;
  /** Stands under a row whose children are on their way, or did not come. */
  note?: "loading" | "failed";
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function NestedTable<Row extends NestedRow>({
  label,
  columns,
  rows,
  getName,
  defaultExpanded = [],
  selectable = false,
  selected: controlled,
  defaultSelected = [],
  onSelectedChange,
  loadChildren,
  className,
}: NestedTableProps<Row>) {
  const body = useRef<HTMLTableSectionElement>(null);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [inner, setInner] = useState(defaultSelected);
  const selected = controlled ?? inner;
  const [sort, setSort] = useState<{ id: string; down: boolean }>();
  const [loaded, setLoaded] = useState<Record<string, Row[]>>({});
  const [failed, setFailed] = useState<string[]>([]);
  const [focused, setFocused] = useState<string>();
  const [message, setMessage] = useState("");

  const childrenOf = (row: Row) => (row.children as Row[] | undefined) ?? loaded[row.id];
  /** The rows at the ends. Rows whose children are not here yet stand for themselves. */
  const endsOf = (row: Row): string[] => {
    const children = childrenOf(row);
    return children?.length ? children.flatMap(endsOf) : [row.id];
  };

  const lines = useMemo(() => {
    const column = columns.find(({ id }) => id === sort?.id);
    const by = column?.sortBy;
    const found: Line<Row>[] = [];
    function add(list: Row[], level: number, parent?: string) {
      const sorted = by
        ? list.toSorted((a, b) => {
            const [one, two] = [by(a), by(b)];
            const order = typeof one === "number" && typeof two === "number" ? one - two : String(one).localeCompare(String(two), undefined, { numeric: true });
            return sort?.down ? -order : order;
          })
        : list;
      sorted.forEach((row, index) => {
        const children = (row.children as Row[] | undefined) ?? loaded[row.id];
        const isParent = Boolean(children?.length || (row.hasChildren && !children));
        const isOpen = isParent && expanded.includes(row.id);
        found.push({
          row,
          level,
          parent,
          position: index + 1,
          siblings: list.length,
          isParent,
          isOpen,
          note: isOpen && !children ? (failed.includes(row.id) ? "failed" : "loading") : undefined,
        });
        if (isOpen && children) add(children, level + 1, row.id);
      });
    }
    add(rows, 1);
    return found;
  }, [rows, columns, sort, expanded, loaded, failed]);

  useMoveRows(body, lines);

  // The choice as it is when an answer arrives, not as it was when the row was opened.
  const chosenNow = useRef(selected);
  useLayoutEffect(() => {
    chosenNow.current = selected;
  });

  const asked = useRef(new Set<string>());
  function load(row: Row) {
    if (childrenOf(row) || !loadChildren || asked.current.has(row.id)) return;
    asked.current.add(row.id);
    const done = () => asked.current.delete(row.id);
    loadChildren(row).then(
      (children) => {
        done();
        setLoaded((old) => ({ ...old, [row.id]: children }));
        setMessage(`${getName(row)}: ${children.length} ${children.length === 1 ? "row" : "rows"}`);
        // A chosen row hands its choice over to its children.
        const now = chosenNow.current;
        if (children.length && now.includes(row.id)) select([...now.filter((id) => id !== row.id), ...children.map(({ id }) => id)]);
      },
      () => {
        done();
        setFailed((old) => [...old, row.id]);
        setMessage(`${getName(row)} did not load`);
      },
    );
  }

  // Also for rows that are open from the start.
  const loadOpen = useEffectEvent(() => lines.forEach(({ row, note }) => note === "loading" && load(row)));
  useEffect(() => loadOpen(), [lines]);

  /** The row is open and says that it is loading, so the children are asked for again. */
  const retry = (row: Row) => setFailed((old) => old.filter((id) => id !== row.id));

  function toggle({ row, isOpen }: Line<Row>) {
    if (!isOpen) retry(row);
    setExpanded(isOpen ? expanded.filter((id) => id !== row.id) : [...expanded, row.id]);
  }

  function select(next: string[]) {
    chosenNow.current = next;
    setInner(next);
    onSelectedChange?.(next);
  }
  function check(row: Row) {
    const ends = endsOf(row);
    const isAll = ends.every((id) => selected.includes(id));
    select(isAll ? selected.filter((id) => !ends.includes(id)) : [...new Set([...selected, ...ends])]);
  }

  function changeSort(id: string) {
    // First up, then down, then the order the rows came in.
    setSort(sort?.id !== id ? { id, down: false } : sort.down ? undefined : { id, down: true });
  }

  const ids = lines.map(({ row }) => row.id);
  const tabStop = focused && ids.includes(focused) ? focused : ids[0];
  const goTo = (id?: string) => id && body.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();

  function press(event: KeyboardEvent<HTMLElement>) {
    // Buttons and links in the cells keep their own keys.
    if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.altKey) return;
    const index = ids.indexOf(event.currentTarget.dataset.id ?? "");
    const line = lines[index];
    const { key } = event;
    if (key === "ArrowDown") goTo(ids[index + 1]);
    else if (key === "ArrowUp") goTo(ids[index - 1]);
    else if (key === "Home") goTo(ids[0]);
    else if (key === "End") goTo(ids[ids.length - 1]);
    else if (key === "ArrowRight" && line.isParent) {
      if (!line.isOpen) toggle(line);
      else if (!line.note) goTo(ids[index + 1]);
    } else if (key === "ArrowLeft") {
      if (line.isOpen) toggle(line);
      else goTo(line.parent);
    } else if (key === "Enter" && line.isParent) toggle(line);
    else if (key === " " && selectable) check(line.row);
    else return;
    event.preventDefault();
  }

  const everything = rows.flatMap(endsOf);
  const chosen = everything.filter((id) => selected.includes(id)).length;
  const place = (level: number, isParent: boolean) => ({ paddingLeft: `${(level - 1) * 1.25 + (isParent ? 0 : 1.75)}rem` });

  return (
    <>
      <Table label={label} role="treegrid" aria-multiselectable={selectable || undefined} className={className}>
        <TableHeader>
          <TableRow>
            {selectable && (
              <TableHead className="sticky left-0 z-10 w-0 bg-card pr-0">
                <Checkbox
                  className="align-middle"
                  aria-label="Choose all"
                  checked={chosen > 0 && chosen === everything.length}
                  indeterminate={chosen > 0 && chosen < everything.length}
                  onCheckedChange={() => select(chosen === everything.length ? selected.filter((id) => !everything.includes(id)) : [...new Set([...selected, ...everything])])}
                />
              </TableHead>
            )}
            {columns.map((column, index) => (
              <TableHead
                key={column.id}
                align={column.align}
                sort={sort?.id === column.id ? (sort.down ? "descending" : "ascending") : "none"}
                onSort={column.sortBy && (() => changeSort(column.id))}
                className={cn(
                  !index && ["sticky z-10 bg-card *:ml-5", selectable ? "left-8" : "left-0"],
                  !index && !column.sortBy && "pl-10",
                  column.className,
                )}
              >
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody ref={body}>
          {lines.map((line) => {
            const { row, level, isParent, isOpen, note } = line;
            const ends = selectable ? endsOf(row) : [];
            const count = ends.filter((id) => selected.includes(id)).length;
            const isChosen = count > 0 && count === ends.length;
            return [
              <TableRow
                key={row.id}
                data-id={row.id}
                tabIndex={row.id === tabStop ? 0 : -1}
                aria-level={level}
                aria-posinset={line.position}
                aria-setsize={line.siblings}
                aria-expanded={isParent ? isOpen : undefined}
                aria-selected={selectable ? isChosen : undefined}
                onFocus={() => setFocused(row.id)}
                onKeyDown={press}
                className={cn("bg-card -outline-offset-2 outline-ring focus-visible:outline-2 in-[tbody]:hover:bg-accent", isChosen && "bg-accent")}
              >
                {selectable && (
                  <TableCell role="gridcell" className="sticky left-0 z-10 h-10 w-0 bg-inherit pr-0">
                    <Checkbox tabIndex={-1} className="align-middle" aria-label={`Choose ${getName(row)}`} checked={isChosen} indeterminate={count > 0 && !isChosen} onCheckedChange={() => check(row)} />
                  </TableCell>
                )}
                {columns.map((column, index) =>
                  index ? (
                    <TableCell key={column.id} role="gridcell" align={column.align} className={cn("h-10", column.className)}>
                      {column.cell(row)}
                    </TableCell>
                  ) : (
                    // The first column stays in view when the others scroll.
                    <TableCell key={column.id} role="gridcell" className={cn("sticky z-10 h-10 bg-inherit", selectable ? "left-8" : "left-0", column.className)}>
                        <span className="flex min-w-0 items-center gap-1" style={place(level, isParent)}>
                          {isParent && (
                            <button
                              type="button"
                              tabIndex={-1}
                              aria-label={`${isOpen ? "Close" : "Open"} ${getName(row)}`}
                              onClick={() => toggle(line)}
                              className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground transition-colors hover:text-foreground"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                className={cn("size-3.5 transition-[rotate] duration-200 motion-reduce:transition-none", isOpen && "rotate-90")}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="m9 6 6 6-6 6" />
                              </svg>
                            </button>
                          )}
                          <span className="truncate">{column.cell(row)}</span>
                        </span>
                    </TableCell>
                  ),
                )}
              </TableRow>,
              note && (
                <tr key={`${row.id} note`} className="border-t-0">
                  <td colSpan={columns.length + (selectable ? 1 : 0)} className="sticky left-0 h-11 px-4 text-muted-foreground">
                    <span className={cn("flex items-center gap-2", selectable && "ml-7")} style={place(level + 1, false)}>
                      {note === "loading" ? (
                        <span className="h-3 w-40 animate-pulse rounded-sm bg-muted motion-reduce:animate-none">
                          <span className="sr-only">Loading</span>
                        </span>
                      ) : (
                        <>
                          Did not load.
                          <button type="button" onClick={() => retry(row)} className="min-h-6 cursor-pointer text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2">
                            Try again
                          </button>
                        </>
                      )}
                    </span>
                  </td>
                </tr>
              ),
            ];
          })}
        </TableBody>
      </Table>
      <p role="status" className="sr-only">
        {message}
      </p>
    </>
  );
}

/** Rows glide to their new place when others open, close or are sorted. */
function useMoveRows(body: { current: HTMLElement | null }, lines: unknown) {
  const before = useRef<Map<string, number>>(undefined);

  useBrowserLayoutEffect(() => {
    const elements = [...(body.current?.querySelectorAll<HTMLElement>("[data-id]") ?? [])];
    const now = new Map(elements.map((element) => [element.dataset.id ?? "", element.offsetTop]));
    const old = before.current;
    before.current = now;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timing = { duration: 220, easing: "cubic-bezier(0.16,1,0.3,1)" };
    // More rows than fit on a screen need no motion.
    for (const element of elements.slice(0, 80)) {
      const id = element.dataset.id ?? "";
      const from = old.get(id);
      const to = now.get(id) ?? 0;
      if (from === undefined) element.animate({ opacity: [0, 1], translate: ["0 -0.5rem", "0 0"] }, timing);
      else if (from !== to) element.animate({ translate: [`0 ${from - to}px`, "0 0"] }, timing);
    }
  }, [body, lines]);
}
