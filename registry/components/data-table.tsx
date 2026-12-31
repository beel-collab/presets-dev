"use client";

import { type CSSProperties, Fragment, type KeyboardEvent, type ReactNode, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Checkbox } from "@/components/presets/checkbox";
import { DataTableBar } from "@/components/presets/data-table-bar";
import { DataTableEnd, SkeletonRows } from "@/components/presets/data-table-end";
import { DataTableFilter } from "@/components/presets/data-table-filter";
import { DataTableHead, DataTableSort } from "@/components/presets/data-table-head";
import { DataRow, GroupRow, pinClass, pinStyle } from "@/components/presets/data-table-row";
import {
  checkWidth,
  type DataColumn,
  drawnEntries,
  filterRows,
  fitWidths,
  groupHeight,
  groupRows,
  layOut,
  narrowHeight,
  optionsOf,
  pinPlaces,
  searchRows,
  showColumns,
  sortRows,
  type TableView,
  valueOf,
  write,
} from "@/components/presets/data-table-rows";
import { type TableSelection, useTableSelection } from "@/components/presets/data-table-selection";
import { DataTableTop } from "@/components/presets/data-table-top";
import type { Filter } from "@/components/presets/filter-match";
import { TableBody, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

export type { DataColumn, TableSelection, TableView };

export interface DataTableProps<Row extends { id: string }> {
  /** What the rows are, such as "Customers". It is the title. */
  label: string;
  columns: DataColumn<Row>[];
  rows: Row[];
  /** Lets people choose rows. Returns the buttons for the bar with the chosen rows. */
  actions?: (selection: TableSelection) => ReactNode;
  /** The sorting, filters, groups and columns, when you control them. */
  view?: TableView;
  defaultView?: TableView;
  onViewChange?: (view: TableView) => void;
  /** Shows a search field. It looks in all columns. */
  search?: boolean;
  /** Gets the next rows and adds them to `rows`. Called near the end, and first when there are no rows. */
  onLoadMore?: (signal: AbortSignal) => Promise<unknown>;
  hasMore?: boolean;
  /** The server sorts and filters. The table shows the rows as they come. */
  serverSide?: boolean;
  /** With serverSide: how many rows match in all. */
  total?: number;
  /** For rows you load yourself, without onLoadMore. */
  loading?: boolean;
  /** In pixels. All rows have the same height. */
  rowHeight?: number;
  /** What shows when there are no rows at all. */
  empty?: ReactNode;
  /** Goes next to the title, such as a search field or a button. */
  children?: ReactNode;
  locale?: string;
  className?: string;
}

const none: Filter[] = [];
const narrowWidth = 560;
/** Loads more when this many pixels are left. */
const ahead = 600;
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function DataTable<Row extends { id: string }>({
  label,
  columns,
  rows,
  actions,
  view: controlled,
  defaultView = {},
  onViewChange,
  search = false,
  onLoadMore,
  hasMore = Boolean(onLoadMore),
  serverSide = false,
  total,
  loading = false,
  rowHeight = 40,
  empty,
  children,
  locale = "en-US",
  className,
}: DataTableProps<Row>) {
  const titleId = useId();
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const [innerView, setInnerView] = useState(defaultView);
  const view = controlled ?? innerView;
  const { sort, filters = none, query = "", groupBy, widths: savedWidths } = view;
  const [scroll, setScroll] = useState({ top: 0, height: 640, room: 0, left: false, right: false });
  /** A column while its edge is dragged. */
  const [dragged, setDragged] = useState<Record<string, number>>();
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const [active, setActive] = useState<{ key: string; index: number }>();
  const [news, setNews] = useState("");
  const [loadState, setLoadState] = useState<"idle" | "busy" | "failed">("idle");
  const loader = useRef<AbortController>(undefined);
  const askedAt = useRef(-1);
  /** What has the focus in the table, or what opened the menu that has it. */
  const focused = useRef<Element>(null);
  const opener = useRef<Element>(null);

  const isNarrow = scroll.room > 0 && scroll.room < narrowWidth;
  const canChoose = Boolean(actions);
  // Pinned columns that leave no room for the others would hide them for good.
  const pinned = [...(view.left ?? []), ...(view.right ?? [])].reduce((sum, id) => sum + (savedWidths?.[id] ?? columns.find((column) => column.id === id)?.width ?? 160), 0);
  const canPin = !isNarrow && (!scroll.room || pinned < scroll.room * 0.7);
  const shown = useMemo(() => showColumns(columns, { hidden: view.hidden, left: view.left, right: view.right }, canPin, isNarrow), [columns, view.hidden, view.left, view.right, canPin, isNarrow]);
  const lineHeight = isNarrow ? Math.max(rowHeight, 48) : rowHeight;
  const height = isNarrow ? narrowHeight(shown, lineHeight) : rowHeight;

  const matching = useMemo(() => (serverSide ? rows : searchRows(filterRows(rows, columns, filters), columns, query, locale)), [serverSide, rows, columns, filters, query, locale]);
  const sorted = useMemo(() => {
    const column = serverSide ? undefined : columns.find(({ id }) => id === sort?.column);
    return sortRows(matching, column, Boolean(sort?.descending), locale);
  }, [serverSide, matching, columns, sort?.column, sort?.descending, locale]);
  const groupColumn = columns.find(({ id }) => id === groupBy);
  const groups = useMemo(
    () => groupColumn && groupRows(sorted, groupColumn, optionsOf(groupColumn, sorted, locale), sort?.column === groupColumn.id && Boolean(sort.descending), closed),
    [groupColumn, sorted, sort?.column, sort?.descending, closed, locale],
  );
  const { entries, height: listHeight } = useMemo(() => layOut(sorted, groups, height), [sorted, groups, height]);
  const order = useMemo(() => entries.flatMap(({ row }) => (row ? [row.id] : [])), [entries]);
  const matchCount = serverSide ? (total ?? rows.length) : matching.length;
  const selection = useTableSelection(rows, order, matchCount, serverSide);

  const before = canChoose ? checkWidth : 0;
  const widths = fitWidths(shown, { ...savedWidths, ...dragged }, scroll.room - before);
  const width = before + widths.reduce((sum, one) => sum + one, 0);
  const pins = pinPlaces(shown, widths, before);
  const headHeight = isNarrow ? 44 : 40;
  const topRoom = headHeight + (groups ? groupHeight : 0);

  // The row with the focus is always in the page, so scrolling it away does not lose the focus.
  const activeIndex = active ? entries.findIndex(({ key }) => key === active.key) : 0;
  const stop = Math.min(activeIndex < 0 ? (active?.index ?? 0) : activeIndex, entries.length - 1);
  const drawn = drawnEntries(entries, scroll.top, scroll.height, stop);
  const drawnEnd = drawn.length ? entries[drawn[drawn.length - 1]].top + entries[drawn[drawn.length - 1]].height : 0;

  const canLoad = Boolean(onLoadMore) && hasMore;
  const wantsMore = canLoad && !loading && loadState === "idle" && scroll.top + scroll.height > listHeight - ahead;
  const hasNothing = !rows.length;
  const isFirstLoad = hasNothing && (loading || (canLoad && loadState !== "failed"));

  const measure = useCallback(() => {
    const element = box.current;
    if (!element) return;
    const next = {
      // In steps, so most scroll events change nothing.
      top: Math.floor(element.scrollTop / 48) * 48,
      height: element.clientHeight + 48,
      room: element.clientWidth,
      left: element.scrollLeft > 0,
      right: element.scrollLeft + element.clientWidth < element.scrollWidth - 1,
    };
    setScroll((old) => (Object.keys(next).every((key) => old[key as keyof typeof next] === next[key as keyof typeof next]) ? old : next));
  }, []);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [measure]);

  useEffect(() => {
    if (!wantsMore || askedAt.current === rows.length) return;
    askedAt.current = rows.length;
    loadMore();
  });
  useEffect(
    () => () => {
      loader.current?.abort();
      askedAt.current = -1;
    },
    [],
  );

  async function loadMore() {
    const controller = new AbortController();
    loader.current?.abort();
    loader.current = controller;
    // Always waits a moment, so nothing changes while React is still busy.
    const isLoaded = await Promise.resolve()
      .then(() => {
        setLoadState("busy");
        return onLoadMore?.(controller.signal);
      })
      .then(
        () => true,
        () => false,
      );
    if (!controller.signal.aborted) setLoadState(isLoaded ? "idle" : "failed");
  }

  // Finds the nearest place for the focus when the thing that had it is gone, such as a deleted row or a filter.
  useBrowserLayoutEffect(() => {
    if (!focused.current || focused.current.isConnected || document.activeElement !== document.body) return;
    focused.current = null;
    (box.current?.querySelector<HTMLElement>("[data-stop][tabindex='0']") ?? title.current)?.focus({ preventScroll: true });
  });

  function change(part: TableView, text = "") {
    const next = { ...view, ...part };
    setInnerView(next);
    onViewChange?.(next);
    setNews(text);
    const isOther = "filters" in part || "query" in part;
    if (!(isOther || "sort" in part || "groupBy" in part)) return;
    if (box.current) box.current.scrollTop = 0;
    if (!serverSide || !(isOther || "sort" in part)) return;
    // These are other rows, so what is on its way does not count anymore.
    loader.current?.abort();
    askedAt.current = -1;
    setLoadState("idle");
    if (isOther) selection.clear();
  }

  const nameOf = (row: Row) => write(valueOf(columns[0], row), columns[0], locale) || row.id;
  const shownWidths = () => Object.fromEntries(shown.map(({ id }, index) => [id, widths[index]]));

  /** Scrolls until an entry is between the names of the columns and the lower edge. */
  function reveal(index: number) {
    const element = box.current;
    const entry = entries[index];
    if (!element || !entry) return;
    const low = headHeight + entry.top + entry.height - element.clientHeight;
    element.scrollTop = Math.max(Math.min(element.scrollTop, entry.top + headHeight - topRoom), low);
  }

  // The bar makes the list shorter. The row that was just chosen must not end up under it.
  const hasBar = canChoose && selection.count > 0;
  const hadBar = useRef(false);
  useBrowserLayoutEffect(() => {
    if (hasBar && !hadBar.current && document.activeElement?.closest("tbody") && root.current?.contains(document.activeElement)) reveal(stop);
    hadBar.current = hasBar;
  });

  /** Moves the focus to an entry, also one that is not in the page yet. */
  function goTo(index: number) {
    const entry = entries[index];
    const element = box.current;
    if (!entry || !element) return;
    flushSync(() => setActive({ key: entry.key, index }));
    reveal(index);
    element.querySelector<HTMLElement>(`[data-key="${CSS.escape(entry.key)}"] [data-stop]`)?.focus({ preventScroll: true });
  }

  function press(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest("[data-stop], [role=checkbox]")) return;
    const { group, row } = entries[stop] ?? {};
    const page = Math.max(Math.floor((scroll.height - topRoom) / height) - 1, 1);
    const to = { ArrowDown: stop + 1, ArrowUp: stop - 1, PageDown: Math.min(stop + page, entries.length - 1), PageUp: Math.max(stop - page, 0), Home: 0, End: entries.length - 1 }[event.key];
    if (to !== undefined) {
      event.preventDefault();
      const next = entries[to];
      if (!next) return;
      goTo(to);
      // With Shift, the rows on the way become like this one.
      if (event.shiftKey && canChoose && row && next.row) {
        const between = entries.slice(Math.min(stop, to), Math.max(stop, to) + 1).flatMap((entry) => (entry.row ? [entry.row.id] : []));
        selection.mark(between, selection.isChosen(row.id));
      }
    } else if (group && ((event.key === "ArrowLeft" && group.isOpen) || (event.key === "ArrowRight" && !group.isOpen))) {
      event.preventDefault();
      toggleGroup(group.value);
    } else if (canChoose && event.key.toLowerCase() === "a" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      selection.mark(sorted.map(({ id }) => id), true);
    }
  }

  function toggleGroup(value: string) {
    const next = new Set(closed);
    if (!next.delete(value)) next.add(value);
    setClosed(next);
  }

  // The rows keep the same function, so choosing one does not draw all of them again.
  const latest = useRef(selection.toggle);
  useEffect(() => {
    latest.current = selection.toggle;
  });
  const choose = useCallback((id: string, on: boolean, withRange: boolean) => latest.current(id, on, withRange), []);

  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  const noun = label.toLowerCase();
  const chosenHere = canChoose && selection.count ? sorted.filter(({ id }) => selection.isChosen(id)).length : 0;
  const unseen = serverSide ? 0 : selection.count - chosenHere;
  const isChosenAll = sorted.length > 0 && chosenHere === sorted.length;
  const text = `${selection.isAll && selection.count === matchCount ? "All " : ""}${number(selection.count)} selected`;
  let count = number(serverSide ? matchCount : rows.length);
  if (canLoad && (!serverSide || total === undefined)) count += "+";
  const isNarrowed = filters.length > 0 || query.trim() !== "";
  if (!serverSide && isNarrowed) count = `${number(matching.length)} of ${count}`;
  const endState = isFirstLoad
    ? "first-load"
    : hasNothing && loadState === "failed"
      ? "first-failed"
      : !entries.length && !canLoad
        ? isNarrowed
          ? "no-match"
          : "empty"
        : !onLoadMore
          ? undefined
          : !hasMore
            ? "all"
            : loadState === "failed"
              ? "failed"
              : loadState === "busy"
                ? "loading"
                : "more";
  const span = shown.length + (canChoose ? 1 : 0);

  return (
    <div
      ref={root}
      data-slot="data-table"
      role="group"
      aria-labelledby={titleId}
      onFocus={({ target }) => {
        // Menus are drawn somewhere else, but their events come here too.
        if (root.current?.contains(target)) opener.current = target;
        focused.current = opener.current;
      }}
      onBlur={({ relatedTarget }) => {
        if (relatedTarget && !root.current?.contains(relatedTarget)) focused.current = null;
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented || !selection.count || !root.current?.contains(event.target as Node)) return;
        selection.clear();
      }}
      className={cn("flex max-h-160 w-full min-w-0 flex-col overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm", className)}
    >
      <DataTableTop
        title={label}
        titleId={titleId}
        titleRef={title}
        count={hasNothing ? undefined : count}
        columns={columns}
        rows={rows}
        view={view}
        onChange={change}
        onOpenGroups={groups && ((open) => setClosed(new Set(open ? [] : groups.map(({ value }) => value))))}
        isNarrow={isNarrow}
        hasSearch={search}
        locale={locale}
      >
        {children}
      </DataTableTop>

      <div
        ref={box}
        onScroll={measure}
        data-left={scroll.left || undefined}
        data-right={scroll.right || undefined}
        // Without rows to stop at, the box itself takes the focus, so the arrow keys can scroll it.
        {...(!canChoose && !groups && { tabIndex: 0, role: "region", "aria-labelledby": titleId })}
        style={{ "--room": scroll.room ? `${scroll.room}px` : "100%", ...pins.style, scrollPadding: isNarrow ? `${topRoom}px 0 8px` : `${topRoom}px ${pins.right}px 8px ${pins.left}px` } as CSSProperties}
        className="relative min-h-0 flex-1 overflow-auto overscroll-x-contain outline-ring [overflow-anchor:none] focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <table
          role="table"
          aria-labelledby={titleId}
          aria-rowcount={canLoad ? (serverSide && total !== undefined && !groups ? total + 1 : -1) : entries.length + 1}
          aria-busy={loading || loadState === "busy" || undefined}
          style={isNarrow ? undefined : { width: scroll.room ? width : "100%", minWidth: width }}
          className={cn("text-left", isNarrow ? "block" : "table-fixed border-separate border-spacing-0")}
        >
          {!isNarrow && (
            <colgroup>
              {canChoose && <col style={{ width: checkWidth }} />}
              {shown.map(({ id }, index) => (
                <col key={id} style={{ width: widths[index] }} />
              ))}
            </colgroup>
          )}
          <TableHeader role="rowgroup" className={cn("sticky top-0 z-10 bg-card", isNarrow ? "block" : "border-0")}>
            <TableRow role="row" aria-rowindex={1} className={cn("[--row:var(--card)]", isNarrow && "flex")}>
              {canChoose && (
                <TableHead role="columnheader" className={cn("sticky left-0 z-2 bg-card p-0 shadow-[-2.5px_-0.5px_0_-0.5px_var(--row)] first:pl-4", isNarrow ? "flex h-11 w-10.5 shrink-0 items-center" : "border-b")}>
                  <Checkbox
                    aria-label={`Select all ${number(sorted.length)} ${noun}`}
                    checked={isChosenAll}
                    indeterminate={!isChosenAll && chosenHere > 0}
                    disabled={!sorted.length}
                    onCheckedChange={(on) => selection.mark(sorted.map(({ id }) => id), on)}
                    className="align-middle after:-inset-3"
                  />
                </TableHead>
              )}
              {shown.map((column, index) =>
                isNarrow ? (
                  <TableHead key={column.id} role="columnheader" aria-sort={column.id === sort?.column ? (sort.descending ? "descending" : "ascending") : undefined} className={column.isTitle ? cn("h-11 p-0 first:pl-2", canChoose && "pl-1.5") : "sr-only"}>
                    <span className="sr-only">{column.header}</span>
                    {column.isTitle && <DataTableSort columns={shown} view={view} onChange={change} />}
                  </TableHead>
                ) : (
                  <DataTableHead
                    key={column.id}
                    column={column}
                    width={widths[index]}
                    view={view}
                    onChange={(part, text) => change("left" in part ? { ...part, widths: shownWidths() } : part, text)}
                    onResize={(to, isDone) => {
                      // The others keep their width, so the edge stays under the pointer.
                      const next = { ...savedWidths, ...shownWidths(), [column.id]: to };
                      setDragged(isDone ? undefined : next);
                      if (isDone) change({ widths: next });
                    }}
                    canHide={!column.isTitle}
                    onHide={() => {
                      change({ hidden: [...(view.hidden ?? []), column.id] }, `${column.header} is hidden`);
                      // Its menu is gone. The columns button is where it comes back.
                      root.current?.querySelector<HTMLElement>("[data-columns]")?.focus();
                    }}
                    filter={(close) => (
                      <DataTableFilter column={column} columns={columns} rows={rows} hasCounts={!serverSide && !canLoad} filters={filters} onFiltersChange={(next) => change({ filters: next })} onDone={close} locale={locale} />
                    )}
                    style={pinStyle(column, index)}
                    className={cn("border-b bg-card", pinClass(column))}
                  />
                ),
              )}
            </TableRow>
          </TableHeader>
          <TableBody
            role="rowgroup"
            onKeyDown={press}
            onFocus={({ target }) => {
              const key = target.closest<HTMLElement>("[data-key]")?.dataset.key;
              if (key && key !== active?.key) setActive({ key, index: entries.findIndex((entry) => entry.key === key) });
            }}
            // Shift would also mark text.
            onMouseDown={(event) => event.shiftKey && (event.target as HTMLElement).closest("[role=checkbox]") && event.preventDefault()}
            className={cn("divide-y-0 transition-opacity", isNarrow && "block", !endState && "[&>tr:last-child]:border-b-0 [&>tr:last-child>td]:border-b-0", loading && !hasNothing && "opacity-60")}
          >
            {drawn.map((index, position) => {
              const { key, top, group, row } = entries[index];
              const last = entries[drawn[position - 1]];
              const gap = top - (last ? last.top + last.height : 0);
              return (
                <Fragment key={key}>
                  {gap > 0 && <Gap height={gap} span={span} isNarrow={isNarrow} />}
                  {group ? (
                    <GroupRow
                      group={group}
                      place={index + 2}
                      span={span}
                      isNarrow={isNarrow}
                      onToggle={toggleGroup}
                      onChoose={canChoose ? (on) => selection.mark(group.rows.map(({ id }) => id), on) : undefined}
                      chosen={selection.count ? group.rows.filter(({ id }) => selection.isChosen(id)).length : 0}
                      isStop={index === stop}
                      locale={locale}
                    />
                  ) : (
                    <DataRow
                      row={row}
                      id={row.id}
                      name={nameOf(row)}
                      place={index + 2}
                      columns={shown}
                      height={height}
                      rowHeight={lineHeight}
                      isNarrow={isNarrow}
                      onChoose={canChoose ? choose : undefined}
                      isChosen={canChoose && selection.isChosen(row.id)}
                      isStop={index === stop}
                      locale={locale}
                    />
                  )}
                </Fragment>
              );
            })}
            {listHeight > drawnEnd && <Gap height={listHeight - drawnEnd} span={span} isNarrow={isNarrow} />}
            {isFirstLoad && <SkeletonRows columns={shown} height={height} hasBoxes={canChoose} isNarrow={isNarrow} />}
          </TableBody>
        </table>

        {endState && (
          <div className="sticky left-0 w-(--room)">
            <DataTableEnd noun={noun} state={endState} count={count} empty={empty} onLoad={loadMore} onClearFilters={() => change({ filters: [], query: "" })} />
          </div>
        )}
      </div>

      {hasBar && (
        <DataTableBar
          text={text}
          hidden={unseen ? `${number(unseen)} not shown` : undefined}
          more={serverSide && isChosenAll && !selection.isAll && matchCount > selection.count ? `Select all ${number(matchCount)}` : undefined}
          onMore={selection.chooseAll}
          onClear={selection.clear}
          isNarrow={isNarrow}
        >
          {actions?.(selection.forActions)}
        </DataTableBar>
      )}
      <span role="status" className="sr-only">
        {news}
      </span>
    </div>
  );
}

/** Takes the space of the rows that are not in the page. */
function Gap({ height, span, isNarrow }: { height: number; span: number; isNarrow: boolean }) {
  return (
    <tr aria-hidden="true" className={cn(isNarrow && "block")}>
      <td colSpan={span} style={{ height }} className={cn("p-0", isNarrow && "block")} />
    </tr>
  );
}
