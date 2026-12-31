"use client";

import { type ComponentProps, useEffect, useRef, useState } from "react";
import { ScrollFade } from "@/components/presets/scroll-fade";
import { cn } from "@/lib/utils";

export interface TableProps extends ComponentProps<"table"> {
  /** What the table lists, such as "Invoices". Screen readers say it. */
  label: string;
}

/** A table that scrolls sideways inside its own box when it does not fit. */
export function Table({ label, className, ...props }: TableProps) {
  const box = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setScrolls(element.scrollWidth > element.clientWidth));
    observer.observe(element);
    // Longer text makes the table wider, and not the box.
    if (element.lastElementChild) observer.observe(element.lastElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box}
      data-slot="table-box"
      data-scroll-fade=""
      // A table that scrolls needs to be reachable, so the arrow keys can move it.
      {...(scrolls && { tabIndex: 0, role: "group", "aria-label": `${label}, scrolls sideways` })}
      className="relative w-full overflow-x-auto outline-ring focus-visible:outline-2"
    >
      <ScrollFade />
      <table data-slot="table" aria-label={label} className={cn("w-full text-left text-sm", className)} {...props} />
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("border-b", className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("divide-y", className)} {...props} />;
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={cn("transition-colors in-[tbody]:hover:bg-accent/60", className)} {...props} />;
}

type Align = "start" | "end";
const cell = "px-3 whitespace-nowrap first:pl-4 last:pr-4";
const end = "text-right tabular-nums";

export interface TableHeadProps extends Omit<ComponentProps<"th">, "align"> {
  /** Use end for columns of numbers, in the head and in its cells. */
  align?: Align;
  /** How the rows are sorted by this column now. */
  sort?: "ascending" | "descending" | "none";
  /** Turns the column name into a button. Called when people press it. */
  onSort?: () => void;
}

export function TableHead({ align = "start", sort = "none", onSort, className, children, ...props }: TableHeadProps) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      aria-sort={onSort && sort !== "none" ? sort : undefined}
      className={cn(cell, "h-9 font-medium text-muted-foreground", align === "end" && end, className)}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "group/sort -mx-2 inline-flex h-7 cursor-pointer items-center gap-1 rounded-(--radius-button) px-2 outline-ring transition-colors hover:text-foreground focus-visible:outline-2",
            sort !== "none" && "text-foreground",
            align === "end" && "flex-row-reverse",
          )}
        >
          {children}
          <svg
            viewBox="0 0 24 24"
            className={cn(
              "size-3.5 transition-[rotate,opacity] motion-reduce:transition-none",
              sort === "descending" && "rotate-180",
              // Pale, so it says the column can be sorted and the sorted one still stands out.
              sort === "none" && "opacity-50 group-hover/sort:opacity-100",
            )}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={sort === "none" ? "m8 9 4-4 4 4M8 15l4 4 4-4" : "M12 19V5M6 11l6-6 6 6"} />
          </svg>
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableCellProps extends Omit<ComponentProps<"td">, "align"> {
  align?: Align;
}

export function TableCell({ align = "start", className, ...props }: TableCellProps) {
  // The space is for text with two lines. A button or field has enough of its own, and must not make the row taller.
  return <td data-slot="table-cell" className={cn(cell, "h-10 py-1.25 has-[button,input]:py-0", align === "end" && end, className)} {...props} />;
}
