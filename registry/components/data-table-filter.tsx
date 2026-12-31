"use client";

import { type KeyboardEvent, useId, useMemo, useState } from "react";
import { Checkbox } from "@/components/presets/checkbox";
import { type DataColumn, filterRows, optionsOf, valueOf } from "@/components/presets/data-table-rows";
import { DatePicker } from "@/components/presets/date-picker";
import type { FilterOption } from "@/components/presets/filter-bar";
import type { Filter, FilterOperator } from "@/components/presets/filter-match";
import { Input } from "@/components/presets/input";

export interface DataTableFilterProps<Row> {
  column: DataColumn<Row>;
  columns: DataColumn<Row>[];
  rows: Row[];
  /** Whether to say how many rows each option has. Only right when all rows are here. */
  hasCounts: boolean;
  filters: Filter[];
  onFiltersChange: (filters: Filter[]) => void;
  onDone: () => void;
  locale: string;
}

/** What is in the filter of one column. The table behind it changes with every choice. */
export function DataTableFilter<Row>({ column, columns, rows, hasCounts, filters, onFiltersChange, onDone, locale }: DataTableFilterProps<Row>) {
  const { id, header, type = "text", unit } = column;
  const own = filters.filter(({ field }) => field === id);
  const valueFor = (operator: FilterOperator) => own.find((filter) => filter.operator === operator)?.value;

  // Counted with the filters of the other columns, so the number is what people will see.
  const counts = useMemo(() => {
    if (type !== "options" || !hasCounts) return;
    const found = new Map<string, number>();
    for (const row of filterRows(rows, columns, filters.filter(({ field }) => field !== column.id))) {
      const value = String(valueOf(column, row));
      found.set(value, (found.get(value) ?? 0) + 1);
    }
    return found;
  }, [type, hasCounts, rows, columns, filters, column]);

  function put(operator: FilterOperator, value: Filter["value"] | null) {
    const place = filters.findIndex((filter) => filter.field === id && filter.operator === operator);
    const isEmpty = value === null || value === "" || (Array.isArray(value) && !value.length);
    if (isEmpty) onFiltersChange(filters.filter((_, index) => index !== place));
    else onFiltersChange(place < 0 ? [...filters, { field: id, operator, value }] : filters.with(place, { field: id, operator, value }));
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onDone();
      }}
      className="grid gap-3"
    >
      <div className="flex h-6 items-center justify-between gap-3">
        <span className="truncate font-semibold">{header}</span>
        {own.length > 0 && (
          <button
            type="button"
            onClick={(event) => {
              // This button goes away, so the focus goes to what it cleared.
              event.currentTarget.form?.querySelector<HTMLElement>("input:not([type=checkbox]), [role=checkbox]")?.focus();
              onFiltersChange(filters.filter(({ field }) => field !== id));
            }}
            className="relative cursor-pointer rounded-sm text-muted-foreground outline-ring after:absolute after:-inset-2 hover:text-foreground focus-visible:outline-2"
          >
            Clear
          </button>
        )}
      </div>
      {type === "options" && (
        <Options label={header} options={optionsOf(column, rows, locale)} counts={counts} value={(valueFor("is") as string[]) ?? []} onChange={(value) => put("is", value)} />
      )}
      {type === "text" && <Input aria-label={`${header} contains`} placeholder="Contains" autoComplete="off" spellCheck={false} value={String(valueFor("contains") ?? "")} onChange={(event) => put("contains", event.target.value)} />}
      {type === "number" && (
        <div className="grid grid-cols-2 gap-2">
          <NumberInput label="At least" unit={unit} value={valueFor("at-least")} onChange={(value) => put("at-least", value)} />
          <NumberInput label="At most" unit={unit} value={valueFor("at-most")} onChange={(value) => put("at-most", value)} />
        </div>
      )}
      {type === "date" && (
        <>
          <DatePicker aria-label={`${header} from`} placeholder="From" locale={locale} value={(valueFor("from") as string) ?? null} max={valueFor("until") as string | undefined} onValueChange={(value) => put("from", value)} />
          <DatePicker aria-label={`${header} until`} placeholder="Until" locale={locale} value={(valueFor("until") as string) ?? null} min={valueFor("from") as string | undefined} onValueChange={(value) => put("until", value)} />
        </>
      )}
    </form>
  );
}

function NumberInput({ label, unit, value, onChange }: { label: string; unit?: string; value?: Filter["value"]; onChange: (value: number | null) => void }) {
  const [text, setText] = useState(String(value ?? ""));
  const [seen, setSeen] = useState(value);
  // Changed from outside, such as with Clear.
  if (value !== seen) {
    setSeen(value);
    setText(String(value ?? ""));
  }
  const isWrong = text.trim() !== "" && !Number.isFinite(read(text));
  return (
    <label className="grid gap-1.5">
      <span className="text-muted-foreground">
        {label}
        {unit && ` (${unit})`}
      </span>
      <Input
        inputMode="decimal"
        autoComplete="off"
        value={text}
        aria-invalid={isWrong || undefined}
        onChange={({ target }) => {
          const number = target.value.trim() ? read(target.value) : null;
          setText(target.value);
          if (Number.isNaN(number)) return;
          setSeen(number ?? undefined);
          onChange(number);
        }}
      />
    </label>
  );
}

const read = (text: string) => Number(text.trim().replace(",", "."));

function Options({ label, options, counts, value, onChange }: { label: string; options: FilterOption[]; counts?: Map<string, number>; value: string[]; onChange: (value: string[]) => void }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const shown = options.filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase()));

  function move(event: KeyboardEvent<HTMLElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const boxes = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=checkbox]")];
    boxes[(boxes.indexOf(event.target as HTMLElement) + step + boxes.length) % boxes.length]?.focus();
  }

  return (
    <div className="grid gap-2">
      {options.length > 8 && <Input aria-label={`Find in ${label.toLowerCase()}`} placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} />}
      <div role="group" aria-label={label} onKeyDown={move} className="-mx-2 -mb-1 max-h-64 overflow-y-auto overscroll-contain px-0.5 pb-0.5">
        {shown.map((option) => (
          <div key={option.value} className="flex items-center rounded-sm px-1.5 hover:bg-accent has-focus-visible:bg-accent">
            <Checkbox
              id={`${id}${option.value}`}
              aria-labelledby={`${id}${option.value}label`}
              checked={value.includes(option.value)}
              onCheckedChange={(on) => onChange(on ? [...value, option.value] : value.filter((one) => one !== option.value))}
            />
            <label htmlFor={`${id}${option.value}`} className="flex min-h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 pl-2.5 select-none pointer-coarse:min-h-11">
              <span id={`${id}${option.value}label`} className="flex min-w-0 items-center gap-2">
                {option.icon}
                <span className="truncate">{option.label}</span>
              </span>
              {counts && <span className="ml-auto text-xs text-muted-foreground tabular-nums">{counts.get(option.value) ?? 0}</span>}
            </label>
          </div>
        ))}
        {!shown.length && <p className="px-2 py-1.5 text-muted-foreground">Nothing found.</p>}
      </div>
    </div>
  );
}
