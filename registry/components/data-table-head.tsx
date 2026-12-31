"use client";

import { type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, useRef, useState } from "react";
import type { ShownColumn, TableView } from "@/components/presets/data-table-rows";
import { DropdownMenu, DropdownMenuCheckbox, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Popover, PopoverContent } from "@/components/presets/popover";
import { TableHead } from "@/components/presets/table";
import { cn } from "@/lib/utils";

export interface DataTableHeadProps<Row> {
  column: ShownColumn<Row>;
  width: number;
  view: TableView;
  /** Changes a part of the view, and says it to screen readers. */
  onChange: (part: TableView, news: string) => void;
  /** Called while the edge moves, and once more with isDone. */
  onResize: (width: number, isDone: boolean) => void;
  onHide: () => void;
  canHide: boolean;
  /** What opens under the column to filter it. */
  filter: (close: () => void) => ReactNode;
  className?: string;
  style?: CSSProperties;
}

const orders = { text: ["Sort A to Z", "Sort Z to A"], options: ["Sort first to last", "Sort last to first"], number: ["Sort low to high", "Sort high to low"], date: ["Sort old to new", "Sort new to old"] };
const paths = {
  filter: "M4 6h16M7 12h10M10 18h4",
  group: "M4 6h16M8 12h12M8 18h12M4 12v6",
  left: "M4 4v16M20 12H9m4-4-4 4 4 4",
  right: "M20 4v16M4 12h11m-4-4 4 4-4 4",
  unpin: "M5 12h14",
  width: "M4 5v14M20 5v14M8 12h8m-6-2-2 2 2 2m4-4 2 2-2 2",
  hide: "M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 8.5 4 9.5 7a13 13 0 0 1-2.6 4M6.5 6.6A12.7 12.7 0 0 0 2.5 12c1 3 4.5 7 9.5 7a9.5 9.5 0 0 0 4.2-1M9.9 9.9a3 3 0 0 0 4.2 4.2",
};
const minWidth = 72;
const maxWidth = 640;
const clamp = (width: number) => Math.round(Math.min(Math.max(width, minWidth), maxWidth));

const look = "flex h-8 min-w-0 cursor-pointer items-center gap-1 rounded-(--radius-button) outline-ring transition-colors hover:text-foreground focus-visible:outline-2";

/** The names of the two ways to sort. Options with their own order do not go from A to Z. */
function ordersOf<Row>({ type = "text", options }: ShownColumn<Row>) {
  return type === "actions" ? orders.text : orders[type === "options" && !options ? "text" : type];
}
/** The change of the view, and what screen readers say. */
function sortBy<Row>({ id, header }: ShownColumn<Row>, descending: boolean | undefined): [TableView, string] {
  return descending === undefined ? [{ sort: undefined }, "Not sorted"] : [{ sort: { column: id, descending } }, `Sorted by ${header}, ${descending ? "descending" : "ascending"}`];
}

/** The name of a column, with everything people can do to it. */
export function DataTableHead<Row>({ column, width, view, onChange, onResize, onHide, canHide, filter, className, style }: DataTableHeadProps<Row>) {
  const { id, header, type = "text", pin } = column;
  const [isFiltering, setIsFiltering] = useState(false);
  const cell = useRef<HTMLTableCellElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const handle = useRef<HTMLSpanElement>(null);
  /** What opens when the menu has closed, so they do not fight over the focus. */
  const next = useRef<"filter" | "width">(undefined);

  if (type === "actions") {
    return (
      <TableHead role="columnheader" className={className} style={style}>
        <span className="sr-only">{header}</span>
      </TableHead>
    );
  }

  const isSorted = view.sort?.column === id;
  const descending = Boolean(view.sort?.descending);
  const hasFilter = Boolean(view.filters?.some(({ field }) => field === id));
  const isGrouped = view.groupBy === id;
  const [up, down] = ordersOf(column);

  const sort = (to: boolean | undefined) => onChange(...sortBy(column, to));
  function movePin(to?: "left" | "right") {
    const without = (ids: string[] = []) => ids.filter((one) => one !== id);
    const [left, right] = [without(view.left), without(view.right)];
    onChange({ left: to === "left" ? [...left, id] : left, right: to === "right" ? [id, ...right] : right }, to ? `${header} stays at the ${to}` : `${header} scrolls with the rest`);
  }

  function drag(event: PointerEvent<HTMLElement>) {
    if (event.button) return;
    event.preventDefault();
    const target = event.currentTarget;
    const start = event.clientX;
    // A column that is pinned to the right grows to the left.
    const direction = pin === "right" ? -1 : 1;
    let now = width;
    const move = (to: globalThis.PointerEvent) => onResize((now = clamp(width + (to.clientX - start) * direction)), false);
    const end = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("lostpointercapture", end);
      onResize(now, true);
    };
    target.setPointerCapture(event.pointerId);
    target.addEventListener("pointermove", move);
    target.addEventListener("lostpointercapture", end);
  }
  function resizeByKey(event: KeyboardEvent) {
    const step = { ArrowLeft: -16, ArrowRight: 16 }[event.key];
    if (step) onResize(clamp(width + step * (event.shiftKey ? 4 : 1)), true);
    else if (["Enter", "Escape", " "].includes(event.key)) menuButton.current?.focus();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <TableHead
      ref={cell}
      role="columnheader"
      aria-sort={isSorted ? (descending ? "descending" : "ascending") : undefined}
      className={cn("group/head relative p-0 first:pl-1 last:pr-1", className)}
      style={style}
    >
      <DropdownMenu
        onOpenChangeComplete={(isOpen) => {
          if (isOpen) return;
          if (next.current === "filter") setIsFiltering(true);
          if (next.current === "width") handle.current?.focus();
          next.current = undefined;
        }}
      >
        <div className={cn("flex h-10 items-center gap-0.5 px-1", type === "number" && "justify-end in-[th:last-child]:flex-row-reverse in-[th:last-child]:justify-start")}>
          <button type="button" onClick={() => sort(!isSorted ? false : descending ? undefined : true)} className={cn(look, "px-2", isSorted && "font-semibold text-foreground", type === "number" && "flex-row-reverse")}>
            <span className="truncate">{header}</span>
            {isSorted ? <SortArrow descending={descending} /> : <Icon path="m8 9 4-4 4 4M8 15l4 4 4-4" className="size-3.5 min-w-0 shrink-[99] opacity-50" />}
          </button>
          <DropdownMenuTrigger
            ref={menuButton}
            aria-label={`${header} options${hasFilter ? ", filtered" : ""}`}
            className={cn(
              "grid size-6 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) outline-ring transition-[color,background-color,opacity] group-hover/head:opacity-100 hover:bg-accent hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 data-popup-open:bg-accent data-popup-open:text-foreground data-popup-open:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100",
              hasFilter ? "text-primary" : !isFiltering && "opacity-0",
            )}
          >
            <Icon path={hasFilter ? paths.filter : "m7 10 5 5 5-5"} className="size-4" />
          </DropdownMenuTrigger>
        </div>
        <DropdownMenuContent align={type === "number" ? "end" : "start"} className="min-w-52">
          {[up, down].map((label, index) => {
            const isOn = isSorted && descending === Boolean(index);
            return (
              <DropdownMenuCheckbox key={label} closeOnClick checked={isOn} onCheckedChange={() => sort(isOn ? undefined : Boolean(index))}>
                <OrderName label={label} descending={Boolean(index)} />
              </DropdownMenuCheckbox>
            );
          })}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => (next.current = "filter")}>
            <Icon path={paths.filter} />
            {hasFilter ? "Change filter" : "Filter"}
          </DropdownMenuItem>
          {type === "options" && (
            <DropdownMenuItem onClick={() => onChange({ groupBy: isGrouped ? undefined : id }, isGrouped ? "Not grouped" : `Grouped by ${header}`)}>
              <Icon path={paths.group} />
              {isGrouped ? "Stop grouping" : `Group by ${header.toLowerCase()}`}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          {(["left", "right"] as const).map((side) =>
            pin === side ? (
              <DropdownMenuItem key={side} onClick={() => movePin()}>
                <Icon path={paths.unpin} />
                Unpin
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem key={side} onClick={() => movePin(side)}>
                <Icon path={paths[side]} />
                Pin {side}
              </DropdownMenuItem>
            ),
          )}
          <DropdownMenuItem onClick={() => (next.current = "width")}>
            <Icon path={paths.width} />
            Change width
          </DropdownMenuItem>
          {canHide && (
            <DropdownMenuItem onClick={onHide}>
              <Icon path={paths.hide} />
              Hide column
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Popover open={isFiltering} onOpenChange={setIsFiltering}>
        <PopoverContent anchor={cell} align={type === "number" ? "end" : "start"} finalFocus={menuButton} initialFocus={() => true} aria-label={`Filter by ${header.toLowerCase()}`} className="w-64 p-3">
          {filter(() => setIsFiltering(false))}
        </PopoverContent>
      </Popover>

      <span
        ref={handle}
        role="separator"
        aria-orientation="vertical"
        aria-label={`Width of ${header}`}
        aria-valuenow={width}
        aria-valuemin={minWidth}
        aria-valuemax={maxWidth}
        tabIndex={-1}
        onPointerDown={drag}
        onKeyDown={resizeByKey}
        className={cn(
          "group/edge absolute inset-y-0 z-1 flex w-2.5 cursor-col-resize touch-none items-center outline-none pointer-coarse:w-4",
          pin === "right" ? "left-0 justify-start" : "right-0 justify-end",
        )}
      >
        <span className="h-4 w-px bg-border opacity-0 transition-[height,opacity] group-hover/edge:h-full group-hover/edge:w-0.5 group-hover/edge:bg-ring group-focus/edge:h-full group-focus/edge:w-0.5 group-focus/edge:bg-ring group-active/edge:h-full group-active/edge:w-0.5 group-active/edge:bg-ring in-[thead:hover]:opacity-100 group-focus/edge:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100" />
      </span>
    </TableHead>
  );
}

/** On a phone: one button that sorts and groups, in place of all the names. */
export function DataTableSort<Row>({ columns, view, onChange }: { columns: ShownColumn<Row>[] } & Pick<DataTableHeadProps<Row>, "view" | "onChange">) {
  const named = columns.filter(({ type }) => type !== "actions");
  const sorted = named.find(({ id }) => id === view.sort?.column);
  const descending = Boolean(view.sort?.descending);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(look, "h-11 px-2 text-foreground")}>
        <span>
          {sorted ? <span className="text-muted-foreground">Sort: </span> : "Sort"}
          {sorted?.header}
        </span>
        {sorted ? <SortArrow descending={descending} /> : <Icon path="m7 10 5 5 5-5" className="size-4 text-muted-foreground" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        {named.map((column) => (
          <DropdownMenuCheckbox key={column.id} checked={column === sorted} onCheckedChange={() => onChange(...sortBy(column, column === sorted ? undefined : false))}>
            {column.header}
          </DropdownMenuCheckbox>
        ))}
        {sorted && <DropdownMenuSeparator />}
        {sorted &&
          ordersOf(sorted).map((label, index) => (
            <DropdownMenuCheckbox key={label} closeOnClick checked={descending === Boolean(index)} onCheckedChange={() => onChange(...sortBy(sorted, Boolean(index)))}>
              <OrderName label={label} descending={Boolean(index)} />
            </DropdownMenuCheckbox>
          ))}
        {named.some(({ type }) => type === "options") && <DropdownMenuSeparator />}
        {named.map(({ id, header, type }) =>
          type === "options" ? (
            <DropdownMenuItem key={id} onClick={() => onChange({ groupBy: view.groupBy === id ? undefined : id }, view.groupBy === id ? "Not grouped" : `Grouped by ${header}`)}>
              <Icon path={paths.group} />
              {view.groupBy === id ? "Stop grouping" : `Group by ${header.toLowerCase()}`}
            </DropdownMenuItem>
          ) : null,
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SortArrow({ descending }: { descending: boolean }) {
  return <Icon path="M12 19V5M6 11l6-6 6 6" className={cn("size-4 text-foreground transition-[rotate] motion-reduce:transition-none", descending && "rotate-180")} />;
}

function OrderName({ label, descending }: { label: string; descending: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Icon path={descending ? "M12 5v14M6 13l6 6 6-6" : "M12 19V5M6 11l6-6 6 6"} />
      {label}
    </span>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
