"use client";

import { type ClipboardEvent, type KeyboardEvent, memo, type MouseEvent, type PointerEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { DataGridBar } from "@/components/presets/data-grid-bar";
import { DataGridEditor } from "@/components/presets/data-grid-editor";
import {
  applyChanges,
  type Cell,
  fromClipboard,
  type GridChange,
  type GridColumn,
  type GridRow,
  type GridTint,
  type GridValue,
  goOn,
  type Range,
  read,
  toClipboard,
  toRange,
  toShown,
  toText,
} from "@/components/presets/data-grid-values";
import { cn } from "@/lib/utils";

export type { GridChange, GridColumn, GridRow, GridValue };

export interface DataGridProps {
  /** What the grid holds, such as "Price list". Screen readers say it. */
  label: string;
  columns: GridColumn[];
  rows?: GridRow[];
  defaultRows?: GridRow[];
  /** The cells that are chosen at the start, counted from 0. Without it, the first cell. */
  defaultSelection?: { row: number; column: number; toRow?: number; toColumn?: number };
  /** Called after each edit, paste, fill or undo, with all rows and with the values that changed. */
  onRowsChange?: (rows: GridRow[], changes: GridChange[]) => void;
  /** Returns an empty row with a new id. Turns on adding and deleting rows. */
  newRow?: () => GridRow;
  locale?: string;
  className?: string;
}

interface Step {
  before: GridRow[];
  after: GridRow[];
  changes: GridChange[];
  range: [Cell, Cell];
}

const tints: Record<GridTint, string> = {
  blue: "bg-blue-soft text-blue-ink",
  green: "bg-green-soft text-green-ink",
  yellow: "bg-yellow-soft text-yellow-ink",
  orange: "bg-orange-soft text-orange-ink",
  red: "bg-red-soft text-red-ink",
  pink: "bg-pink-soft text-pink-ink",
  purple: "bg-purple-soft text-purple-ink",
  teal: "bg-teal-soft text-teal-ink",
};
const rowHeight = 36;
/** The name and the number of the chosen cells. */
const marked = "bg-[color-mix(in_oklab,var(--chosen)_55%,var(--background))] font-semibold text-foreground";
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), Math.max(max, 0));

/** Brings a cell into view, next to the names and numbers that stay in place. */
function reveal(box: HTMLElement, cell: HTMLElement, row: number) {
  const top = row * rowHeight;
  const space = box.clientHeight - rowHeight;
  if (top < box.scrollTop) box.scrollTop = top;
  else if (top + rowHeight > box.scrollTop + space) box.scrollTop = top + rowHeight - space;
  const left = cell.offsetLeft - 48;
  if (left < box.scrollLeft) box.scrollLeft = left;
  else if (cell.offsetLeft + cell.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollLeft = cell.offsetLeft + cell.offsetWidth - box.clientWidth;
}

export function DataGrid({ label, columns, rows: controlled, defaultRows = [], defaultSelection: start = { row: 0, column: 0 }, onRowsChange, newRow, locale = "en-US", className }: DataGridProps) {
  const [inner, setInner] = useState(defaultRows);
  const rows = controlled ?? inner;
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ top: 0, height: 480 });
  const [widths, setWidths] = useState<Record<string, number>>({});
  /** The chosen cells go from anchor to active. The focus is on active. */
  const [active, setActive] = useState<Cell>({ row: start.row, column: start.column });
  const [anchor, setAnchor] = useState<Cell>({ row: start.toRow ?? start.row, column: start.toColumn ?? start.column });
  /** The text the editor starts with. Undefined while nobody types. */
  const [editing, setEditing] = useState<string>();
  const [problem, setProblem] = useState("");
  const [news, setNews] = useState("");
  const [filling, setFilling] = useState<Range>();
  /** People chose something themselves. */
  const [touched, setTouched] = useState(false);
  // Safari does not say on a click if it was a finger, only when the press starts.
  const isTouch = useRef(false);
  const wantsFocus = useRef(false);
  /** What is typed right now, for when people press another cell. */
  const draft = useRef("");
  const [{ done, undone }, setHistory] = useState<{ done: Step[]; undone: Step[] }>({ done: [], undone: [] });
  const stopDrag = useRef<() => void>(undefined);

  const last: Cell = { row: rows.length - 1, column: columns.length - 1 };
  // Rows can go away from outside.
  const at: Cell = { row: clamp(active.row, last.row), column: clamp(active.column, last.column) };
  const range = toRange(at, { row: clamp(anchor.row, last.row), column: clamp(anchor.column, last.column) });
  const isWholeRows = rows.length > 0 && range.left === 0 && range.right === last.column;
  const widthOf = (column: GridColumn) => widths[column.id] ?? column.width ?? 140;
  const template = `3rem ${columns.map((column, index) => (index === last.column ? `minmax(${widthOf(column)}px, 1fr)` : `${widthOf(column)}px`)).join(" ")}`;

  const first = clamp(Math.floor(view.top / rowHeight) - 6, last.row);
  const end = Math.min(first + Math.ceil(view.height / rowHeight) + 12, rows.length);
  const shown = Array.from({ length: Math.max(end - first, 0) }, (_, index) => first + index);
  // The active row always exists, so the focus is never lost while scrolling.
  if (rows.length && !shown.includes(at.row)) shown.push(at.row);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setView((old) => ({ ...old, height: element.clientHeight })));
    observer.observe(element);
    return () => {
      observer.disconnect();
      stopDrag.current?.();
    };
  }, []);

  useBrowserLayoutEffect(() => {
    if (!wantsFocus.current || editing !== undefined) return;
    wantsFocus.current = false;
    const cell = box.current?.querySelector<HTMLElement>("[data-active]");
    cell?.focus({ preventScroll: true });
    if (cell && box.current) reveal(box.current, cell, at.row);
  });

  function choose(to: Cell, from: Cell = to, focus = true) {
    setActive(to);
    setAnchor(from);
    setTouched(true);
    setProblem("");
    if (focus) wantsFocus.current = true;
  }

  function commit(next: GridRow[], changes: GridChange[], [to, from]: [Cell, Cell] = [at, anchor]) {
    setHistory({ done: [...done, { before: rows, after: next, changes, range: [active, anchor] }], undone: [] });
    setInner(next);
    onRowsChange?.(next, changes);
    choose(to, from);
  }

  /** Writes text into cells. What does not fit is left out, and counted. */
  function write(texts: { cell: Cell; text: string }[], base = rows, selection?: [Cell, Cell]) {
    const changes: GridChange[] = [];
    let wrong = 0;
    for (const { cell, text } of texts) {
      const column = columns[cell.column];
      const row = base[cell.row];
      if (!column || !row || column.readOnly) continue;
      const { value, problem: why } = read(text, column, locale);
      const before = row[column.id] ?? null;
      if (why) wrong++;
      else if (value !== before) changes.push({ row: row.id, column: column.id, before, after: value });
    }
    if (changes.length || base !== rows) commit(applyChanges(base, changes, "after"), changes, selection);
    else if (selection) choose(...selection);
    if (wrong) setProblem(`${wrong} ${wrong === 1 ? "value does" : "values do"} not fit and ${wrong === 1 ? "was" : "were"} left out.`);
  }

  function step(entry: Step | undefined, key: "before" | "after") {
    if (!entry) return;
    if (editing !== undefined) {
      // Leaving the field saves it, so what is still open here did not fit. That goes first.
      setEditing(undefined);
      choose(at);
      return;
    }
    setHistory(key === "before" ? { done: done.slice(0, -1), undone: [...undone, entry] } : { done: [...done, entry], undone: undone.slice(0, -1) });
    const other = key === "before" ? "after" : "before";
    // When the rows changed from outside since then, only the values go back.
    const next = rows === entry[other] ? entry[key] : applyChanges(rows, entry.changes, key);
    setInner(next);
    onRowsChange?.(next, entry.changes.map((change) => ({ ...change, before: change[other], after: change[key] })));
    choose(...entry.range);
    setNews(key === "before" ? "Undone" : "Done again");
  }
  const undo = () => step(done.at(-1), "before");
  const redo = () => step(undone.at(-1), "after");

  function edit(cell: Cell, text?: string) {
    const column = columns[cell.column];
    const value = rows[cell.row]?.[column.id];
    if (column.readOnly) {
      setProblem(`${column.header} cannot be changed here.`);
      return;
    }
    if (column.type === "checkbox") {
      write([{ cell, text: value ? "" : "true" }], rows, [cell, cell]);
      return;
    }
    setProblem("");
    // The field has to be there before this key press ends, so the letter lands in it. This also works with Japanese and other input.
    draft.current = text ?? toText(value, locale);
    flushSync(() => {
      setActive(cell);
      setAnchor(cell);
      setTouched(true);
      setEditing(draft.current);
    });
  }

  /** Returns false when the text does not fit. Then the field stays open. */
  function finish(text: string, move: Partial<Cell> = {}, focus = true) {
    const { problem: why } = read(text, columns[at.column], locale);
    if (why) {
      setProblem(why);
      return false;
    }
    setEditing(undefined);
    const to = { row: clamp(at.row + (move.row ?? 0), last.row), column: clamp(at.column + (move.column ?? 0), last.column) };
    write([{ cell: at, text }], rows, [to, to]);
    wantsFocus.current = focus;
    return true;
  }

  function addRows(count: number) {
    return newRow ? [...rows, ...Array.from({ length: count }, newRow)] : rows;
  }
  function addRow() {
    const to = { row: rows.length, column: 0 };
    commit(addRows(1), [], [to, to]);
    setNews("Row added");
  }
  function deleteRows() {
    const count = range.bottom - range.top + 1;
    const to = { row: range.top, column: 0 };
    commit(rows.filter((_, index) => index < range.top || index > range.bottom), [], [to, to]);
    setNews(`${count} ${count === 1 ? "row" : "rows"} deleted`);
  }

  function clear() {
    const texts = [];
    for (let row = range.top; row <= range.bottom; row++) for (let column = range.left; column <= range.right; column++) texts.push({ cell: { row, column }, text: "" });
    write(texts);
  }

  function copy(event: ClipboardEvent) {
    if (editing !== undefined || !rows.length) return;
    event.preventDefault();
    event.clipboardData.setData("text/plain", toClipboard(rows, columns, range, locale));
    const count = (range.bottom - range.top + 1) * (range.right - range.left + 1);
    setNews(`${count} ${count === 1 ? "cell" : "cells"} copied`);
    if (event.type === "cut") clear();
  }

  function paste(event: ClipboardEvent) {
    if (editing !== undefined) return;
    event.preventDefault();
    const clip = fromClipboard(event.clipboardData.getData("text"));
    const [height, width] = [clip.length, Math.max(...clip.map((row) => row.length))];
    // A small copy fills a larger choice when it fits in it a whole number of times.
    const [tall, wide] = [range.bottom - range.top + 1, range.right - range.left + 1];
    const repeats = tall % height === 0 && wide % width === 0;
    const [down, across] = repeats ? [tall, wide] : [height, width];
    const missing = range.top + down - rows.length;
    const base = missing > 0 ? addRows(missing) : rows;
    const texts = [];
    for (let row = 0; row < down; row++) for (let column = 0; column < across; column++) texts.push({ cell: { row: range.top + row, column: range.left + column }, text: clip[row % height][column % width] ?? "" });
    const start = { row: range.top, column: range.left };
    write(texts, base, [start, { row: Math.min(range.top + down, base.length) - 1, column: Math.min(range.left + across - 1, last.column) }]);
  }

  /** Goes on with the chosen cells into the new ones. */
  function fill(target: Range) {
    const texts: { cell: Cell; text: string }[] = [];
    const isDown = target.top !== range.top || target.bottom !== range.bottom;
    const [from, to] = isDown ? [range.left, range.right] : [range.top, range.bottom];
    for (let line = from; line <= to; line++) {
      const [start, end] = isDown ? [range.top, range.bottom] : [range.left, range.right];
      const spot = (place: number): Cell => (isDown ? { row: place, column: line } : { row: line, column: place });
      const valueOf = (place: number) => rows[spot(place).row][columns[spot(place).column].id] ?? null;
      const values = Array.from({ length: end - start + 1 }, (_, index) => valueOf(start + index));
      const [low, high] = isDown ? [target.top, target.bottom] : [target.left, target.right];
      goOn(values, high - end).forEach((value, index) => texts.push({ cell: spot(end + 1 + index), text: toText(value, locale) }));
      goOn(values, start - low, true).forEach((value, index) => texts.push({ cell: spot(start - 1 - index), text: toText(value, locale) }));
    }
    write(texts, rows, [
      { row: target.top, column: target.left },
      { row: target.bottom, column: target.right },
    ]);
  }

  /** Follows the pointer over the cells, and scrolls at the edges. */
  function drag(event: PointerEvent, onMove: (cell: Cell) => void, onEnd: () => void) {
    const element = box.current;
    if (!element) return;
    const heads = [...element.querySelectorAll<HTMLElement>("[role=columnheader][data-column]")];
    const pointer = { x: event.clientX, y: event.clientY };
    let frame = 0;
    function reach() {
      const edge = element!.getBoundingClientRect();
      const push = (value: number, low: number, high: number) => (value < low ? value - low : value > high ? value - high : 0) / 4;
      element!.scrollBy(push(pointer.x, edge.left + 48, edge.right - 8), push(pointer.y, edge.top + rowHeight, edge.bottom - 8));
      const column = heads.findIndex((head) => pointer.x < head.getBoundingClientRect().right);
      onMove({ row: clamp(Math.floor((pointer.y - edge.top - rowHeight + element!.scrollTop) / rowHeight), last.row), column: column < 0 ? last.column : column });
    }
    function follow() {
      reach();
      frame = requestAnimationFrame(follow);
    }
    const move = (next: globalThis.PointerEvent) => {
      pointer.x = next.clientX;
      pointer.y = next.clientY;
      frame ||= requestAnimationFrame(follow);
    };
    stopDrag.current?.();
    stopDrag.current = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
    function end() {
      // A quick drag can end before the first frame.
      if (frame) reach();
      stopDrag.current?.();
      onEnd();
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  const cellOf = (target: EventTarget): Cell | undefined => {
    const cell = (target as HTMLElement).closest<HTMLElement>("[data-cell]");
    const line = cell?.closest<HTMLElement>("[data-row]");
    return cell && line ? { row: Number(line.dataset.row), column: Number(cell.dataset.cell) } : undefined;
  };

  function startChoice(event: PointerEvent) {
    isTouch.current = event.pointerType === "touch";
    const cell = cellOf(event.target);
    // On touch screens dragging scrolls, so there a tap chooses.
    if (!cell || event.button || event.pointerType === "touch") return;
    event.preventDefault();
    if (editing !== undefined && !finish(draft.current, {}, false)) return;
    if ((event.target as HTMLElement).closest("[data-check]")) return edit(cell);
    const from = event.shiftKey ? anchor : cell;
    choose(cell, from);
    drag(
      event,
      (to) => {
        setAnchor(from);
        setActive((old) => (old.row === to.row && old.column === to.column ? old : to));
      },
      () => {
        wantsFocus.current = true;
        setTouched(true);
      },
    );
  }

  function tap(event: MouseEvent) {
    const cell = cellOf(event.target);
    if (!cell || !isTouch.current) return;
    if (editing !== undefined && !finish(draft.current, {}, false)) return;
    const isAgain = touched && cell.row === at.row && cell.column === at.column;
    // The first tap chooses, the second one edits.
    if (isAgain || (event.target as HTMLElement).closest("[data-check]")) edit(cell);
    else choose(cell);
  }

  function startFill(event: PointerEvent) {
    event.preventDefault();
    event.stopPropagation();
    let target = range;
    drag(
      event,
      ({ row, column }) => {
        const [up, down, before, after] = [range.top - row, row - range.bottom, range.left - column, column - range.right];
        const most = Math.max(up, down, before, after);
        target = { ...range };
        if (most <= 0) target = range;
        else if (most === up) target.top = row;
        else if (most === down) target.bottom = row;
        else if (most === before) target.left = column;
        else target.right = column;
        setFilling(target);
      },
      () => {
        setFilling(undefined);
        if (target !== range) fill(target);
      },
    );
  }

  function startWidth(event: PointerEvent, column: GridColumn) {
    event.preventDefault();
    event.stopPropagation();
    const start = (event.currentTarget.parentElement as HTMLElement).offsetWidth - event.clientX;
    const move = (next: globalThis.PointerEvent) => setWidths((old) => ({ ...old, [column.id]: Math.max(start + next.clientX, 56) }));
    const end = () => window.removeEventListener("pointermove", move);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end, { once: true });
    window.addEventListener("pointercancel", end, { once: true });
  }

  function press(event: KeyboardEvent) {
    if (editing !== undefined || !rows.length || !(event.target as HTMLElement).closest("[role=gridcell]")) return;
    const { key, shiftKey } = event;
    const command = event.metaKey || event.ctrlKey;
    const arrows: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const page = Math.max(Math.floor(view.height / rowHeight) - 2, 1);

    if (key in arrows) {
      const [down, across] = arrows[key];
      const column = columns[at.column];
      if (event.altKey && across) setWidths({ ...widths, [column.id]: Math.max(widthOf(column) + across * 16, 56) });
      else {
        const to = { row: clamp(command && down ? (down > 0 ? last.row : 0) : at.row + down, last.row), column: clamp(command && across ? (across > 0 ? last.column : 0) : at.column + across, last.column) };
        choose(to, shiftKey ? anchor : to);
      }
    } else if (key === "Home" || key === "End") {
      const to = { row: command ? (key === "Home" ? 0 : last.row) : at.row, column: key === "Home" ? 0 : last.column };
      choose(to, shiftKey ? anchor : to);
    } else if (key === "PageDown" || key === "PageUp") {
      const to = { ...at, row: clamp(at.row + (key === "PageDown" ? page : -page), last.row) };
      choose(to, shiftKey ? anchor : to);
    } else if (command) {
      const letter = key.toLowerCase();
      if (letter === "a") choose({ row: 0, column: 0 }, last);
      else if (letter === "z") (shiftKey ? redo : undo)();
      else if (letter === "y") redo();
      else if (letter === "d") {
        // Copies the first row of the choice down. One row gets the values above it.
        const from = range.bottom > range.top ? range.top : range.top - 1;
        const texts = [];
        for (let row = from + 1; from >= 0 && row <= range.bottom; row++)
          for (let column = range.left; column <= range.right; column++) texts.push({ cell: { row, column }, text: toText(rows[from][columns[column].id], locale) });
        write(texts);
      } else return;
    } else if (key === "Enter" || key === "F2" || (key === " " && columns[at.column].type === "checkbox")) edit(at);
    else if (key === " " && shiftKey) choose({ row: at.row, column: 0 }, { row: at.row, column: last.column });
    else if (key === "Delete" || key === "Backspace") clear();
    else if (key === "Escape") choose(at);
    else if (columns[at.column].type !== "checkbox" && !event.altKey && (key.length === 1 || key === "Dead" || key === "Process")) {
      // Typing replaces the value. The key itself goes into the new field.
      edit(at, "");
      return;
    } else return;
    event.preventDefault();
  }

  const numbers: number[] = [];
  let filled = 0;
  if (range.top !== range.bottom || range.left !== range.right) {
    for (const row of rows.slice(range.top, range.bottom + 1)) {
      for (const { id } of columns.slice(range.left, range.right + 1)) {
        const value = row[id];
        if (typeof value === "number") numbers.push(value);
        if (value !== null && value !== undefined && value !== "") filled++;
      }
    }
  }
  const sum = numbers.reduce((total, value) => total + value, 0);
  const own = range.left === range.right ? columns[range.left]?.format : undefined;
  const writeNumber = (value: number) => own?.(value) ?? new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);

  const place = ({ top, bottom, left, right }: Range) => ({ gridColumn: `${left + 2} / ${right + 3}`, marginTop: top * rowHeight, height: (bottom - top + 1) * rowHeight + (bottom === last.row ? 0 : 1) });

  return (
    <div data-slot="data-grid" className={cn("flex max-h-120 w-full min-w-0 flex-col overflow-hidden rounded-xl border border-transparent bg-background shadow-(--shadow-box) text-sm", className)}>
      <DataGridBar
        name={rows.length ? `${columns[at.column].header} ${at.row + 1}` : undefined}
        value={toShown(rows[at.row]?.[columns[at.column].id], columns[at.column], locale)}
        canUndo={done.length > 0}
        canRedo={undone.length > 0}
        onUndo={undo}
        onRedo={redo}
      />
      <div
        ref={box}
        role="grid"
        aria-label={label}
        aria-rowcount={rows.length + 1}
        aria-colcount={columns.length + 1}
        aria-multiselectable="true"
        onScroll={({ currentTarget }) => setView({ top: currentTarget.scrollTop, height: currentTarget.clientHeight })}
        onKeyDown={press}
        onCopy={copy}
        onCut={copy}
        onPaste={paste}
        className="relative min-h-0 flex-1 overflow-auto overscroll-contain"
      >
        <div role="row" aria-rowindex={1} style={{ gridTemplateColumns: template, height: rowHeight }} className="sticky top-0 z-30 grid w-max min-w-full border-b bg-background font-medium text-muted-foreground">
          <div role="columnheader" className="sticky left-0 z-10 border-r bg-background">
            <span className="sr-only">Row</span>
          </div>
          {columns.map((column, index) => (
            <div
              key={column.id}
              role="columnheader"
              data-column={column.id}
              aria-colindex={index + 2}
              // Pressing a name chooses the whole column.
              onClick={(event) => {
                if (!rows.length || (editing !== undefined && !finish(draft.current))) return;
                choose({ row: 0, column: index }, { row: last.row, column: event.shiftKey ? anchor.column : index });
              }}
              className={cn(
                "relative flex min-w-0 cursor-pointer items-center border-r px-3 transition-colors select-none last:border-r-0",
                column.type === "number" && "justify-end",
                rows.length > 0 && index >= range.left && index <= range.right && marked,
              )}
            >
              <span className="truncate">{column.header}</span>
              <span
                aria-hidden="true"
                onPointerDown={(event) => startWidth(event, column)}
                onClick={(event) => event.stopPropagation()}
                className="absolute inset-y-0 -right-1.25 z-10 w-2.5 cursor-col-resize touch-none after:absolute after:inset-y-0 after:left-1 after:w-0.5 after:bg-primary after:opacity-0 after:transition-opacity last:right-0 hover:after:opacity-100"
              />
            </div>
          ))}
        </div>

        <div
          role="rowgroup"
          onPointerDown={startChoice}
          onClick={(event) => {
            const line = (event.target as HTMLElement).closest<HTMLElement>("[data-line]")?.dataset.line;
            if (line === undefined) return tap(event);
            // Pressing a number chooses the whole row.
            if (editing !== undefined && !finish(draft.current)) return;
            choose({ row: Number(line), column: 0 }, { row: event.shiftKey ? anchor.row : Number(line), column: last.column });
          }}
          onDoubleClick={(event) => {
            const cell = cellOf(event.target);
            if (cell && columns[cell.column].type !== "checkbox" && !isTouch.current) edit(cell);
          }}
          className="relative w-max min-w-full"
          style={{ height: rows.length * rowHeight }}
        >
          {shown.map((row) => (
            <GridLine
              key={rows[row].id}
              row={rows[row]}
              index={row}
              columns={columns}
              template={template}
              locale={locale}
              left={row >= range.top && row <= range.bottom ? range.left : -1}
              right={row >= range.top && row <= range.bottom ? range.right : -1}
              active={row === at.row ? at.column : -1}
              isMarked={row >= range.top && row <= range.bottom}
            />
          ))}
          {/* Drawn over the cells, so choosing many does not draw them again. */}
          {rows.length > 0 && (
            <div aria-hidden="true" style={{ gridTemplateColumns: template }} className="pointer-events-none absolute inset-x-0 top-0 z-10 grid *:row-start-1">
              <div style={place(range)} className="relative border-2 border-primary bg-primary/8">
                {editing === undefined && (
                  <span
                    onPointerDown={startFill}
                    onDoubleClick={() => range.bottom < last.row && fill({ ...range, bottom: last.row })}
                    className={cn(
                      "pointer-events-auto absolute size-3 cursor-crosshair touch-none rounded-[3px] border-2 border-background bg-primary after:absolute after:-start-2 after:-top-2",
                      // At the last row and column it stays inside, or the grid would grow and scroll.
                      range.right === last.column ? "-end-0.5 after:end-0" : "-end-1.75 after:-end-2",
                      range.bottom === last.row ? "-bottom-0.5 after:bottom-0" : "-bottom-1.75 after:-bottom-2",
                    )}
                  />
                )}
              </div>
              {filling && <div style={place(filling)} className="border-2 border-dashed border-primary" />}
            </div>
          )}
          {editing !== undefined && (
            <div style={{ gridTemplateColumns: template }} className="pointer-events-none absolute inset-x-0 top-0 z-10 grid">
              <div style={place(toRange(at, at))} className="pointer-events-auto relative" onPointerDown={(event) => event.stopPropagation()}>
                <DataGridEditor
                  key={`${at.row} ${at.column}`}
                  column={columns[at.column]}
                  start={editing}
                  label={`${columns[at.column].header}, row ${at.row + 1}`}
                  isWrong={Boolean(problem)}
                  onType={(text) => {
                    draft.current = text;
                    setProblem("");
                  }}
                  onFinish={finish}
                  onCancel={() => {
                    setEditing(undefined);
                    setProblem("");
                    wantsFocus.current = true;
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex min-h-11 shrink-0 flex-wrap items-center gap-x-4 border-t px-3 text-xs text-muted-foreground">
        {newRow && (
          <button type="button" onClick={addRow} className="-ml-2 flex h-8 cursor-pointer items-center gap-1.5 rounded-(--radius-button) px-2 font-medium text-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add row
          </button>
        )}
        {newRow && touched && isWholeRows && (
          <button type="button" onClick={deleteRows} className="-mx-2 h-8 cursor-pointer rounded-(--radius-button) px-2 font-medium text-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2">
            Delete {range.top === range.bottom ? "row" : `${range.bottom - range.top + 1} rows`}
          </button>
        )}
        <span role="alert" className="text-destructive empty:hidden">
          {problem}
        </span>
        <span className="ml-auto flex gap-4 tabular-nums">
          {numbers.length > 1 ? (
            <>
              <span>Average {writeNumber(sum / numbers.length)}</span>
              <span className="text-foreground">Sum {writeNumber(sum)}</span>
            </>
          ) : (
            filled > 1 && <span>{filled} filled</span>
          )}
          {!(filled > 1) && (
            <span>
              {rows.length.toLocaleString(locale)} {rows.length === 1 ? "row" : "rows"}
            </span>
          )}
        </span>
        <span role="status" className="sr-only">
          {news}
        </span>
      </div>
    </div>
  );
}

interface GridLineProps {
  row: GridRow;
  index: number;
  columns: GridColumn[];
  template: string;
  locale: string;
  /** The first and the last chosen column in this row, or -1. */
  left: number;
  right: number;
  /** The column with the focus, or -1. */
  active: number;
  isMarked: boolean;
}

// Only rows that change are drawn again, so moving through thousands of them stays quick.
const GridLine = memo(function GridLine({ row, index, columns, template, locale, left, right, active, isMarked }: GridLineProps) {
  return (
    <div
      role="row"
      data-row={index}
      aria-rowindex={index + 2}
      style={{ gridTemplateColumns: template, height: rowHeight, translate: `0 ${index * rowHeight}px` }}
      className="absolute inset-x-0 top-0 grid border-b"
    >
      <div
        role="rowheader"
        data-line={index}
        className={cn("sticky left-0 z-20 grid cursor-pointer place-items-center border-r bg-background text-xs text-muted-foreground tabular-nums select-none", isMarked && marked)}
      >
        {index + 1}
      </div>
      {columns.map((column, place) => {
        const value = row[column.id];
        const tint = column.tints?.[String(value)];
        return (
          <div
            key={column.id}
            role="gridcell"
            data-cell={place}
            data-active={place === active || undefined}
            tabIndex={place === active ? 0 : -1}
            aria-colindex={place + 2}
            aria-selected={left >= 0 && place >= left && place <= right}
            aria-readonly={column.readOnly || undefined}
            className={cn(
              "flex min-w-0 cursor-cell items-center border-r px-3 outline-primary select-none last:border-r-0 focus:outline-2 focus:-outline-offset-2",
              column.type === "number" && "justify-end tabular-nums",
              column.readOnly && "text-muted-foreground",
            )}
          >
            {column.type === "checkbox" ? (
              <span
                data-check
                className={cn("relative grid size-4.5 cursor-pointer place-items-center rounded-[5px] border border-muted-foreground/70 after:absolute after:-inset-1.5", value && "border-primary bg-primary text-primary-foreground")}
              >
                <span className="sr-only">{value ? "Yes" : "No"}</span>
                {value && (
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                )}
              </span>
            ) : (
              <span className={cn("truncate", tint && ["rounded-full px-2 py-0.5 text-xs font-medium", tints[tint]])}>{toShown(value, column, locale)}</span>
            )}
          </div>
        );
      })}
    </div>
  );
});
