"use client";

import { type CSSProperties, type KeyboardEvent, useMemo, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { PivotFields } from "@/components/presets/pivot-table-fields";
import { buildPivot, flatten, getColumns, measure, partsOf, type PivotField, type PivotLayout, type PivotLeaf, type PivotRow, type PivotSort, type PivotValue } from "@/components/presets/pivot-table-math";
import { type PivotCell, PivotRows } from "@/components/presets/pivot-table-rows";
import { Skeleton } from "@/components/presets/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

const mostColumns = 40;
const rowStep = 100;
const none: PivotRow[] = [];

export interface PivotTableProps {
  title: string;
  /** Leave it out while you load. */
  rows?: PivotRow[];
  /** What is in the rows, in the order to show it. */
  fields: PivotField[];
  /** The numbers people can choose. */
  values: PivotValue[];
  /** What goes where at the start. */
  defaultLayout: PivotLayout;
  /** Called after each change, for example to remember it. */
  onLayoutChange?: (layout: PivotLayout) => void;
  /** Shows gray shapes, also when the rows are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

export function PivotTable({
  title,
  rows: loadedRows,
  fields,
  values,
  defaultLayout,
  onLayoutChange,
  loading,
  failed,
  onRetry,
  locale = "en-US",
}: PivotTableProps) {
  const rows = loadedRows ?? none;
  const [layout, setLayout] = useState(defaultLayout);
  const [sort, setSort] = useState<PivotSort>({ by: "name", down: false });
  const [folded, setFolded] = useState(new Set<string>());
  const [most, setMost] = useState(rowStep);
  /** The cell that Tab goes to. The arrow keys move it. */
  const [place, setPlace] = useState({ row: 0, column: 0 });
  const [cell, setCell] = useState<PivotCell>();
  const [isOpen, setIsOpen] = useState(false);
  const pressed = useRef<HTMLElement>(null);
  const table = useRef<HTMLTableElement>(null);

  const allKeys = useMemo(() => getColumns(rows, layout.columns, fields), [rows, layout, fields]);
  const { root, leaves } = useMemo(() => {
    const chosen = values.filter(({ name }) => layout.values.includes(name)).sort((a, b) => layout.values.indexOf(a.name) - layout.values.indexOf(b.name));
    const list: PivotLeaf[] = [...allKeys.slice(0, mostColumns), undefined].flatMap((key) => chosen.map((value) => ({ id: JSON.stringify([key ?? null, value.name]), key, value })));
    return { leaves: list, root: buildPivot(rows, layout, fields, sort, list) };
  }, [rows, layout, fields, values, sort, allKeys]);

  if (loading || failed || rows.length === 0) return <Without title={title} loading={loading || (!loadedRows && !failed)} failed={failed} onRetry={onRetry} />;

  const all = flatten(root, folded);
  const shown = [...all.slice(0, most), root];
  const [atRow, atColumn] = [Math.min(place.row, shown.length - 1), Math.min(place.column, leaves.length)];
  const groups = layout.rows.length > 1 ? root.children.map(({ id }) => id) : [];
  const isFolded = groups.length > 0 && groups.every((id) => folded.has(id));
  const count = new Intl.NumberFormat(locale).format;
  const write = ({ value }: PivotLeaf, number: number) => new Intl.NumberFormat(locale, value.format).format(number);

  function change(next: PivotLayout) {
    if (next.rows.join() !== layout.rows.join()) {
      setFolded(new Set());
      setMost(rowStep);
    }
    setLayout(next);
    onLayoutChange?.(next);
  }

  function fold(id: string, close: boolean) {
    const next = new Set(folded);
    if (close) next.add(id);
    else next.delete(id);
    setFolded(next);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!(event.target instanceof HTMLElement) || !event.target.dataset.place) return;
    const node = shown[atRow];
    const canFold = atColumn === 0 && node.children.length > 0 && node !== root;
    if (canFold && event.key === (folded.has(node.id) ? "ArrowRight" : "ArrowLeft")) {
      event.preventDefault();
      return fold(node.id, event.key === "ArrowLeft");
    }
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], Home: [0, -Infinity], End: [0, Infinity] }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = { row: Math.min(Math.max(atRow + step[0], 0), shown.length - 1), column: Math.min(Math.max(atColumn + step[1], 0), leaves.length) };
    setPlace(next);
    table.current?.querySelector<HTMLElement>(`[data-place="${next.row} ${next.column}"]`)?.focus();
  }

  const stop = (row: number, column: number) => ({ "data-place": `${row} ${column}`, tabIndex: row === atRow && column === atColumn ? 0 : -1, onFocus: () => setPlace({ row, column }) });
  const sortBy = (by: string) => () => setSort((now) => ({ by, down: now.by === by ? !now.down : by !== "name" }));
  const sorted = (by: string) => (sort.by !== by ? "none" : sort.down ? "descending" : "ascending");
  const inCell = "flex h-11 w-full items-center outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2";
  // The names stay in place when the columns scroll. In a narrow place the totals stay too, when there is room for them.
  const stays = "sticky left-0 z-1 bg-card after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-border @2xl:after:hidden";
  const totals = cn("relative before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border", layout.values.length === 1 && "@max-2xl:bg-card @xs:@max-2xl:sticky @xs:@max-2xl:right-0 @xs:@max-2xl:z-1");

  return (
    <Card className="@container w-full max-w-5xl gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 @lg:p-5">
        <h2 className="text-lg leading-7 font-semibold">{title}</h2>
        <div className="flex gap-2">
          {groups.length > 0 && (
            <Button variant="secondary" size="sm" onClick={() => setFolded(new Set(isFolded ? [] : groups))}>
              {isFolded ? "Unfold all" : "Fold all"}
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => change({ ...layout, rows: layout.columns, columns: layout.rows })}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" />
            </svg>
            Swap rows and columns
          </Button>
        </div>
      </div>
      <PivotFields layout={layout} onLayoutChange={change} fields={fields.filter(({ number }) => !number).map(({ name }) => name)} values={values.map(({ name }) => name)} />

      <Table ref={table} label={title} role="treegrid" onKeyDown={onKeyDown}>
        <TableHeader>
          <TableRow>
            <TableHead sort={sorted("name")} onSort={layout.rows.length ? sortBy("name") : undefined} className={cn(stays, "@lg:first:pl-5")}>
              {layout.rows.join(", ") || <span className="sr-only">Everything</span>}
            </TableHead>
            {leaves.map(({ id, key, value }) => (
              <TableHead key={id} align="end" sort={sorted(id)} onSort={sortBy(id)} className={cn("h-9 py-1.5 @lg:last:pr-5", key === undefined && totals)}>
                <span className="block text-right leading-4">
                  {layout.columns.length > 0 &&
                    (key === undefined ? ["Total"] : partsOf(key)).map((part, index, parts) => (
                      <span key={index} className={cn("block", index < parts.length - 1 && "text-xs font-normal text-muted-foreground")}>
                        {part}
                      </span>
                    ))}
                  {(layout.columns.length === 0 || layout.values.length > 1) && <span className={cn("block", layout.columns.length > 0 && "text-xs font-normal text-muted-foreground")}>{value.name}</span>}
                </span>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map((node, row) => {
            const isTotal = node === root;
            const canFold = !isTotal && node.children.length > 0;
            const isClosed = folded.has(node.id);
            const name = (
              <>
                {canFold && (
                  <svg viewBox="0 0 24 24" className={cn("-ml-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", !isClosed && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                )}
                <span className="line-clamp-2 leading-4.5 text-pretty @md:line-clamp-1">{node.name}</span>
              </>
            );
            return (
              <TableRow
                key={node.id}
                aria-level={isTotal ? 1 : node.path.length}
                aria-expanded={canFold ? !isClosed : undefined}
                className={cn("group transition-[background-color,opacity] duration-200 starting:opacity-0 motion-reduce:transition-none", canFold && "font-medium", isTotal && "bg-muted font-semibold")}
              >
                <th scope="row" className={cn(stays, "p-0", isTotal ? "bg-muted font-semibold" : canFold ? "font-medium" : "font-normal text-muted-foreground", "[tr:hover>&]:bg-[color-mix(in_oklab,var(--accent)_60%,var(--card))]")}>
                  <button
                    type="button"
                    {...stop(row, 0)}
                    onClick={() => canFold && fold(node.id, !isClosed)}
                    className={cn(inCell, "max-w-64 min-w-28 gap-1.5 pr-3 pl-[calc(1rem+var(--level)*1.5rem)] text-left @max-md:max-w-32 @lg:pl-[calc(1.5rem+var(--level)*1.75rem)]", canFold ? "cursor-pointer" : "cursor-default")}
                    style={{ "--level": isTotal ? 0 : node.path.length - 1 } as CSSProperties}
                  >
                    {name}
                  </button>
                </th>
                {leaves.map((leaf, index) => {
                  const number = measure(node, leaf);
                  return (
                    <TableCell key={leaf.id} align="end" className={cn("h-10 p-0 first:pl-0 last:pr-0", leaf.key === undefined && cn(totals, isTotal && "@max-2xl:bg-muted", "@max-2xl:[tr:hover>&]:bg-[color-mix(in_oklab,var(--accent)_60%,var(--card))]"))}>
                      <button
                        type="button"
                        {...stop(row, index + 1)}
                        aria-disabled={number === null || undefined}
                        onClick={(event) => {
                          if (number === null) return;
                          pressed.current = event.currentTarget;
                          setCell({
                            title: [...node.path, ...(leaf.key === undefined ? [] : partsOf(leaf.key))].join(", ") || "Everything",
                            number: `${leaf.value.name} ${write(leaf, number)}`,
                            rows: (leaf.key === undefined ? node.rows : node.byColumn.get(leaf.key)) ?? [],
                          });
                          setIsOpen(true);
                        }}
                        className={cn(inCell, "justify-end px-3 tabular-nums", number === null ? "cursor-default" : "cursor-pointer underline-offset-4 hover:underline", index === leaves.length - 1 && "pr-4 @lg:pr-5")}
                      >
                        {number === null ? (
                          <span className="h-px w-2.5 bg-muted-foreground">
                            <span className="sr-only">Nothing</span>
                          </span>
                        ) : (
                          write(leaf, number)
                        )}
                      </button>
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {(all.length > most || allKeys.length > mostColumns) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-4 py-3 text-sm text-muted-foreground @lg:px-5">
          {all.length > most && (
            <Button variant="secondary" size="sm" onClick={() => setMost(most + rowStep)}>
              Show {count(Math.min(rowStep, all.length - most))} more rows
            </Button>
          )}
          {allKeys.length > mostColumns && `The first ${count(mostColumns)} of ${count(allKeys.length)} columns are shown.`} The totals count everything.
        </div>
      )}
      <PivotRows cell={cell} open={isOpen} onOpenChange={setIsOpen} fields={fields} from={pressed} locale={locale} />
    </Card>
  );
}

/** What shows while there are no rows: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<PivotTableProps, "title" | "loading" | "failed" | "onRetry">) {
  return (
    <Card aria-busy={loading} className="@container w-full max-w-5xl gap-0 overflow-hidden p-0">
      <h2 className="flex min-h-14 items-center p-4 text-lg font-semibold @lg:px-5">{title}</h2>
      {loading ? (
        <div>
          <span role="status" className="sr-only">
            Loading rows
          </span>
          <div className="flex gap-8 border-y p-4">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-8 w-28" />
          </div>
          {[30, 22, 26, 18, 30, 24, 20].map((width, index) => (
            <div key={index} className="flex h-9 items-center justify-between gap-6 border-b px-4 last:border-b-0">
              <Skeleton style={{ width: `${width}%` }} />
              <Skeleton className="w-14" />
              <Skeleton className="w-14" />
              <Skeleton className="w-14 @max-md:hidden" />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The rows did not load" : "Nothing to count yet"}
          description={failed ? "Check your connection and try again." : "The table fills itself after the first sale."}
          action={
            failed &&
            onRetry && (
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        />
      )}
    </Card>
  );
}
