"use client";

import { type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { SortableList } from "@/components/presets/sortable-list";
import { cn } from "@/lib/utils";

export interface RepeatRow {
  /** Stays the same while people type and move rows. */
  id: string;
}

export interface RepeatColumn {
  /** Shown once above the rows. Use the same words in the FieldLabel of the field. */
  label: string;
  /** Any grid size, such as "8rem" or "2fr". */
  width?: string;
}

export interface RepeatFieldsProps<Row extends RepeatRow> extends Omit<ComponentProps<"div">, "children"> {
  /** What the rows are together, such as "Ingredients". */
  label: ReactNode;
  hint?: ReactNode;
  rows: Row[];
  onRowsChange: (rows: Row[]) => void;
  columns: RepeatColumn[];
  /** Makes an empty row with a new id. */
  newRow: () => Row;
  /** What one row is, such as "Ingredient". Buttons and screen readers use it. */
  rowLabel: string;
  /** The name of one row, such as what people typed in it. It names the buttons of the row and the message after it is removed. */
  getName?: (row: Row) => string;
  /** Adds a handle to every row, for dragging and for the arrow keys. */
  sortable?: boolean;
  min?: number;
  max?: number;
  /** Shown while there are no rows. */
  empty?: ReactNode;
  /** The fields of one row, one for each column. Call change with what is new. */
  children: (row: Row, change: (part: Partial<Row>) => void, index: number) => ReactNode;
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const inputs = "input:not([type=hidden],[aria-hidden=true]), textarea, select, [role=combobox]";

export function RepeatFields<Row extends RepeatRow>({
  label,
  hint,
  rows,
  onRowsChange,
  columns,
  newRow,
  rowLabel,
  getName,
  sortable = false,
  min = 0,
  max = Infinity,
  empty,
  children,
  className,
  ...props
}: RepeatFieldsProps<Row>) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const [removed, setRemoved] = useState<{ row: Row; index: number; name: string }>();
  // Where each row was before a row came or went, so the others can glide to their new place.
  const places = useRef<Map<string, number>>(undefined);
  const isFull = rows.length >= max;
  const one = rowLabel.toLowerCase();

  const nameOf = (row: Row, index: number) => getName?.(row)?.trim() || `${rowLabel} ${index + 1}`;
  const boxes = () => [...(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];
  const boxOf = (rowId?: string) => boxes().find((box) => box.dataset.row === rowId);

  useBrowserLayoutEffect(() => {
    const before = places.current;
    places.current = undefined;
    if (!before || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const box of boxes()) {
      const top = before.get(box.dataset.row ?? "");
      const from = top === undefined ? { opacity: 0, transform: "translateY(-0.5rem)" } : { transform: `translateY(${top - box.getBoundingClientRect().top}px)` };
      if (top === undefined || Math.abs(top - box.getBoundingClientRect().top) > 1) box.animate([from, { opacity: 1, transform: "none" }], { duration: 200, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    }
  });

  /** Puts the new rows on the page at once, so focus can go to them. */
  function show(next: Row[], undo?: typeof removed) {
    places.current = new Map(boxes().map((box) => [box.dataset.row ?? "", box.getBoundingClientRect().top]));
    flushSync(() => {
      setRemoved(undo);
      onRowsChange(next);
    });
  }

  function insert(row: Row, index: number) {
    show(rows.toSpliced(index, 0, row));
    boxOf(row.id)?.querySelector<HTMLElement>(inputs)?.focus();
  }

  function remove(row: Row, index: number) {
    const rest = rows.toSpliced(index, 1);
    // An empty row holds nothing to bring back.
    show(rest, isBlank(row, newRow()) ? undefined : { row, index, name: nameOf(row, index) });
    const next = boxOf(rest[Math.min(index, rest.length - 1)]?.id)?.querySelector<HTMLButtonElement>("[data-remove]");
    (next && !next.hasAttribute("data-disabled") ? next : addButton.current)?.focus();
  }

  /** Enter goes to the same field one row down, and past the last row it adds one. */
  function press(event: KeyboardEvent, row: Row, index: number) {
    const field = event.target as HTMLElement;
    if (event.key !== "Enter" || event.defaultPrevented || event.nativeEvent.isComposing || event.metaKey || event.ctrlKey) return;
    if (!field.matches("input:not([type=checkbox], [type=radio], [role=combobox])")) return;
    const below = boxOf(rows[index + 1]?.id);
    // In an empty last row, Enter sends the form as usual.
    if (!below && (isFull || isBlank(row, newRow()))) return;
    event.preventDefault();
    if (!below) return insert(newRow(), rows.length);
    const place = [...(boxOf(row.id)?.querySelectorAll(inputs) ?? [])].indexOf(field);
    const next = below.querySelectorAll<HTMLInputElement>(inputs)[place];
    next?.focus();
    if (next instanceof HTMLInputElement) next.select();
  }

  function draw(row: Row, index: number) {
    const name = nameOf(row, index);
    return (
      <div data-row={row.id} role="group" aria-label={name} onKeyDown={(event) => press(event, row, index)} className={cn("relative flex items-start gap-1.5", columns.length > 1 && index > 0 && "@max-lg:border-t @max-lg:pt-4")}>
        <div
          className={cn(
            "grid min-w-0 flex-1 grid-cols-1 gap-3 @lg:gap-2",
            columns.length > 1 && "@lg:grid-cols-(--columns) @lg:[&_[data-slot=field-label]]:sr-only @max-lg:[&_[data-slot=field-label]]:text-xs @max-lg:[&_[data-slot=field-label]]:font-normal @max-lg:[&_[data-slot=field-label]]:text-muted-foreground @max-lg:[&>:first-child_[data-slot=field-label]]:flex @max-lg:[&>:first-child_[data-slot=field-label]]:min-h-7 @max-lg:[&>:first-child_[data-slot=field-label]]:items-center",
            columns.length === 1 && "[&_[data-slot=field-label]]:sr-only",
          )}
        >
          {children(row, (part) => onRowsChange(rows.map((other) => (other.id === row.id ? { ...other, ...part } : other))), index)}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          data-remove=""
          aria-label={`Remove ${name}`}
          disabled={rows.length <= min}
          onClick={() => remove(row, index)}
          className={cn(
            "text-muted-foreground",
            // On a phone it stands on the line of the first label, so the fields get the whole width.
            columns.length > 1 ? "@max-lg:absolute @max-lg:-end-1.5 @max-lg:size-7 @max-lg:after:absolute @max-lg:after:-inset-2 @lg:pointer-coarse:size-11" : "pointer-coarse:size-11",
            columns.length > 1 && (index > 0 ? "@max-lg:top-4" : "@max-lg:top-0"),
          )}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Button>
      </div>
    );
  }

  const spacing = columns.length > 1 ? "gap-4 @lg:gap-2" : "gap-2";

  return (
    <div
      role="group"
      data-slot="repeat-fields"
      aria-labelledby={`${id}label`}
      aria-describedby={hint ? `${id}hint` : undefined}
      className={cn("@container w-full", className)}
      {...props}
    >
      <div className="grid gap-2">
        <span id={`${id}label`} className="text-sm leading-none font-medium">
          {label}
        </span>
        {hint && (
          <span id={`${id}hint`} className="text-xs leading-snug text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
      <div ref={list} className="mt-4" style={{ "--columns": columns.map(({ width = "minmax(0,1fr)" }) => width).join(" ") } as CSSProperties}>
        {rows.length > 0 && columns.length > 1 && (
          <div aria-hidden="true" className={cn("mb-1.5 hidden gap-2 pe-10.5 text-xs text-muted-foreground @lg:grid @lg:grid-cols-(--columns) pointer-coarse:pe-12.5", sortable && "ps-7.5 pointer-coarse:ps-9.5")}>
            {columns.map((column) => (
              <span key={column.label}>{column.label}</span>
            ))}
          </div>
        )}
        {rows.length === 0 ? (
          empty && <p className="rounded-lg border border-dashed px-4 py-4 text-center text-sm text-muted-foreground">{empty}</p>
        ) : sortable ? (
          <SortableList
            label={rowLabel}
            items={rows.map((row, index) => ({ id: row.id, name: nameOf(row, index), row }))}
            onItemsChange={(items) => {
              setRemoved(undefined);
              onRowsChange(items.map(({ row }) => row));
            }}
            // The list draws cards. Here a row is only a line, until it is picked up.
            className={cn(
              spacing,
              "*:-ms-2.5 *:min-h-0 *:items-start *:border-transparent *:bg-transparent *:p-0 *:has-[[aria-pressed=true]]:bg-background *:[&>div]:py-0",
              columns.length > 1 && "@max-lg:*:[&>button]:-mt-1 @max-lg:*:not-first:[&>button]:mt-3 @max-lg:pointer-coarse:*:[&>button]:-mt-2 @max-lg:pointer-coarse:*:not-first:[&>button]:mt-2",
            )}
          >
            {({ row }, index) => draw(row, index)}
          </SortableList>
        ) : (
          <ul aria-label={rowLabel} className={cn("grid grid-cols-1", spacing)}>
            {rows.map((row, index) => (
              <li key={row.id}>{draw(row, index)}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-3 flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2">
        <Button ref={addButton} type="button" variant="secondary" disabled={isFull} focusableWhenDisabled onClick={() => insert(newRow(), rows.length)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add {one}
        </Button>
        <p role="status" className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
          {removed ? (
            <>
              <span className="truncate">{removed.name} removed.</span>
              <Button type="button" variant="link" size="sm" className="px-1 text-foreground underline" onClick={() => insert(removed.row, Math.min(removed.index, rows.length))}>
                Undo
              </Button>
            </>
          ) : (
            isFull && `${max} is the most you can add.`
          )}
        </p>
      </div>
    </div>
  );
}

const isBlank = (row: RepeatRow, blank: RepeatRow) => JSON.stringify({ ...row, id: "" }) === JSON.stringify({ ...blank, id: "" });
