import type { ReactNode } from "react";
import { Button } from "@/components/presets/button";
import type { DataColumn } from "@/components/presets/data-table-rows";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { Spinner } from "@/components/presets/spinner";
import { cn } from "@/lib/utils";

export interface DataTableEndProps {
  /** What the rows are, such as "customers". */
  noun: string;
  /** Which of these it is now. "more" has rows and can load the next ones. */
  state: "first-load" | "first-failed" | "empty" | "no-match" | "more" | "loading" | "failed" | "all";
  count: string;
  empty?: ReactNode;
  onLoad: () => void;
  onClearFilters: () => void;
}

/** What comes after the last row, or in place of the rows. */
export function DataTableEnd({ noun, state, count, empty, onLoad, onClearFilters }: DataTableEndProps) {
  if (state === "first-load") {
    return (
      <span role="status" className="sr-only">
        Loading {noun}
      </span>
    );
  }
  if (state === "first-failed") {
    return (
      <EmptyState
        kind="error"
        title={`The ${noun} did not load`}
        description="Check your connection."
        action={
          <Button variant="secondary" onClick={onLoad}>
            Try again
          </Button>
        }
      />
    );
  }
  if (state === "no-match") {
    return (
      <EmptyState
        kind="no-results"
        title={`No ${noun} match`}
        description="Try other words or filters, or start again."
        action={
          <Button variant="secondary" onClick={onClearFilters}>
            Show all
          </Button>
        }
      />
    );
  }
  if (state === "empty") return empty ?? <EmptyState title={`No ${noun} yet`} />;
  return (
    <div role="status" className="flex min-h-14 items-center justify-center gap-3 px-4 py-2 text-muted-foreground">
      {state === "all" && `That is all ${count} ${noun}`}
      {state === "loading" && (
        <>
          <Spinner role="presentation" labels={{ working: "" }} className="size-4" />
          Loading more
        </>
      )}
      {state === "more" && (
        <Button variant="ghost" size="sm" onClick={onLoad}>
          Load more
        </Button>
      )}
      {state === "failed" && (
        <>
          <span className="text-destructive">The next {noun} did not load.</span>
          <Button variant="secondary" size="sm" onClick={onLoad}>
            Try again
          </Button>
        </>
      )}
    </div>
  );
}

/** Gray shapes in the places of the first rows. */
export function SkeletonRows<Row>({ columns, height, hasBoxes, isNarrow }: { columns: DataColumn<Row>[]; height: number; hasBoxes: boolean; isNarrow: boolean }) {
  return Array.from({ length: 8 }, (_, row) => (
    <tr key={row} aria-hidden="true" style={{ height }} className={cn(isNarrow && "block border-b")}>
      {isNarrow ? (
        <td className={cn("block space-y-3 pt-4 pr-4 pl-4", hasBoxes && "pl-13")}>
          <Skeleton className="h-3.5 w-2/5" />
          <Skeleton className="h-3 w-4/5" />
        </td>
      ) : (
        <>
          {hasBoxes && <td className="border-b" />}
          {columns.map(({ id, type }, column) => (
            <td key={id} className="border-b px-3 first:pl-4">
              {type !== "actions" && <Skeleton className={cn("h-3", type === "number" && "ml-auto")} style={{ width: `${column ? 45 + ((row * 17 + column * 23) % 35) : 70 - ((row * 13) % 25)}%` }} />}
            </td>
          ))}
        </>
      )}
    </tr>
  ));
}
