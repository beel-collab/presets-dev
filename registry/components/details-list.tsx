"use client";

import { type ComponentProps, createContext, type ReactNode, use } from "react";
import { CopyButton } from "@/components/presets/copy-button";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

const DetailsContext = createContext({ columns: 1, loading: false });

const grids = {
  // The names are as wide as the longest one, so all values start on one line.
  1: "divide-y @sm:grid-cols-[fit-content(45%)_minmax(0,1fr)]",
  2: "gap-x-8 gap-y-5 @sm:grid-cols-2",
  3: "gap-x-8 gap-y-5 @sm:grid-cols-2 @2xl:grid-cols-3",
};

export interface DetailsListProps extends ComponentProps<"dl"> {
  /** With 1, each name stands beside its value. With 2 or 3, the names stand above the values. A narrow place always gets one column. */
  columns?: 1 | 2 | 3;
  /** Shows gray shapes for the values that are not there yet. The names stay. */
  loading?: boolean;
}

/** Names and values about one thing, such as an order or a person. */
export function DetailsList({ columns = 1, loading = false, className, ...props }: DetailsListProps) {
  return (
    <DetailsContext value={{ columns, loading }}>
      <div data-slot="details-list" className={cn("@container w-full", className)}>
        <dl aria-busy={loading || undefined} className={cn("grid grid-cols-1 text-sm", grids[columns])} {...props} />
      </div>
    </DetailsContext>
  );
}

export interface DetailProps extends Omit<ComponentProps<"div">, "children"> {
  label: string;
  /** The value. Without one, or with an empty text, it shows `empty`. 0 is a value. */
  children?: ReactNode;
  /** Shown when there is no value. */
  empty?: ReactNode;
  /** The text to copy. Adds a copy button behind the value. */
  copy?: string;
  /** The value takes the whole width. For long text next to short values. */
  wide?: boolean;
}

export function Detail({ label, children, empty = "Not set", copy, wide = false, className, ...props }: DetailProps) {
  const { columns, loading } = use(DetailsContext);
  const isEmpty = children === undefined || children === null || children === "" || typeof children === "boolean";
  const isBeside = columns === 1;

  return (
    <div
      data-slot="detail"
      className={cn(
        "group/detail grid min-w-0 grid-cols-1 content-start gap-1",
        isBeside && "py-3 first:pt-0 last:pb-0 @sm:col-span-full @sm:grid-cols-subgrid @sm:gap-x-8",
        !isBeside && wide && "@sm:col-span-full",
        className,
      )}
      {...props}
    >
      <dt className={cn("min-w-0 wrap-anywhere text-muted-foreground", !isBeside && "text-xs")}>{label}</dt>
      <dd className="flex min-w-0 items-start gap-1.5">
        {isEmpty && loading ? (
          <span className="flex h-lh w-full items-center">
            {/* Not all of the same length, so it looks like values and not like a wall. */}
            <Skeleton className="h-3.5 w-2/5 rounded-sm group-odd/detail:w-3/5" />
            <span className="sr-only">Loading</span>
          </span>
        ) : isEmpty ? (
          <span className="text-muted-foreground">{empty}</span>
        ) : (
          <div
            className={cn(
              "min-w-0 wrap-anywhere tabular-nums *:data-[slot=inline-edit]:-my-0.5",
              // On a touch screen the pencil of an inline edit stands at the end, in one column with the copy buttons.
              "pointer-coarse:has-[>[data-slot=inline-edit]]:flex-1 pointer-coarse:[&>[data-slot=inline-edit]>span]:grid pointer-coarse:[&>[data-slot=inline-edit]_button>[aria-hidden]]:static pointer-coarse:[&>[data-slot=inline-edit]_button_svg]:top-1 pointer-coarse:[&>[data-slot=inline-edit]_button_svg]:right-3.25 pointer-coarse:[&>[data-slot=inline-edit]_button_svg]:left-auto pointer-coarse:[&>[data-slot=inline-edit]_button]:pr-10",
            )}
          >
            {children}
          </div>
        )}
        {copy && !isEmpty && (
          <CopyButton
            value={copy}
            aria-label={`Copy ${label.toLowerCase()}`}
            // Quiet until people point at the row. On a touch screen it is always there.
            className="-my-1 size-7 rounded-sm text-muted-foreground group-hover/detail:opacity-100 focus:opacity-100 pointer-fine:opacity-0 pointer-coarse:-my-2.5 pointer-coarse:ms-auto pointer-coarse:size-10 [&_svg]:size-4"
          />
        )}
      </dd>
    </div>
  );
}
