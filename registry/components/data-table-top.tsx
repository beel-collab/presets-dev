"use client";

import { type ReactNode, type Ref, useMemo } from "react";
import { Button } from "@/components/presets/button";
import { type DataColumn, optionsOf, type TableView } from "@/components/presets/data-table-rows";
import { DropdownMenu, DropdownMenuCheckbox, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { FilterBar, type FilterField } from "@/components/presets/filter-bar";
import { SearchField } from "@/components/presets/search-field";
import { cn } from "@/lib/utils";

export interface DataTableTopProps<Row> {
  title: string;
  titleId: string;
  titleRef: Ref<HTMLDivElement>;
  /** How many rows there are, in words. */
  count?: string;
  columns: DataColumn<Row>[];
  rows: Row[];
  view: TableView;
  onChange: (part: TableView, news?: string) => void;
  /** Without groups, undefined. */
  onOpenGroups?: (open: boolean) => void;
  isNarrow: boolean;
  hasSearch: boolean;
  locale: string;
  children?: ReactNode;
}

/** The title, the filters, the search and the button for the columns, on one line when there is room. */
export function DataTableTop<Row>({ title, titleId, titleRef, count, columns, rows, view, onChange, onOpenGroups, isNarrow, hasSearch, locale, children }: DataTableTopProps<Row>) {
  const { filters = [], hidden = [], query = "", groupBy } = view;
  const fields = useMemo(
    () =>
      columns.flatMap(({ id, header, type = "text", unit, ...column }): FilterField[] =>
        type === "actions" ? [] : [{ id, label: header, type, unit, options: type === "options" ? optionsOf({ id, header, ...column }, rows, locale) : undefined }],
      ),
    [columns, rows, locale],
  );

  return (
    <div className={cn("flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b py-2.5 pl-4", isNarrow ? "pr-2" : "pr-3")}>
      <div ref={titleRef} tabIndex={-1} className="shrink-0 outline-none">
        <span id={titleId} className="font-semibold">
          {title}
        </span>
        <span role="status" className="ml-2 text-muted-foreground tabular-nums">
          {count}
        </span>
      </div>
      <FilterBar
        fields={fields}
        value={filters}
        onValueChange={(next) => onChange({ filters: next })}
        locale={locale}
        className={isNarrow ? cn((hasSearch || filters.length > 0) && "order-2", "pr-2", !filters.length && "w-auto") : "w-auto min-w-0 flex-1"}
      />
      {hasSearch && (
        <SearchField
          value={query}
          onValueChange={(next) => onChange({ query: next })}
          aria-label={`Search ${title.toLowerCase()}`}
          placeholder="Search"
          autoComplete="off"
          spellCheck={false}
          className={isNarrow ? "order-1 w-auto flex-1 basis-3/5" : "w-52"}
        />
      )}
      <div className={cn("flex items-center gap-2", isNarrow && "ml-auto")}>
        {children}
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Columns" data-columns="" className={cn("text-muted-foreground", isNarrow ? "size-10 pointer-coarse:size-11" : "size-8")} />}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 4v16M15 4v16" />
            </svg>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Columns</DropdownMenuLabel>
              {columns.map(({ id, header, type }, index) =>
                // The first column names the row, so it always shows.
                !index || type === "actions" ? null : (
                  <DropdownMenuCheckbox key={id} checked={!hidden.includes(id)} onCheckedChange={(on) => onChange({ hidden: on ? hidden.filter((one) => one !== id) : [...hidden, id] })}>
                    {header}
                  </DropdownMenuCheckbox>
                ),
              )}
            </DropdownMenuGroup>
            {onOpenGroups && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onOpenGroups(true)}>Open all groups</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onOpenGroups(false)}>Close all groups</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onChange({ groupBy: undefined }, "Not grouped")}>Stop grouping by {columns.find(({ id }) => id === groupBy)?.header.toLowerCase()}</DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
