"use client";

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Calendar } from "@/components/presets/calendar";
import { DropdownMenu, DropdownMenuCheckbox, DropdownMenuContent, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import type { Filter, FilterOperator } from "@/components/presets/filter-match";
import { Input } from "@/components/presets/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
  /** A small picture before the label, 16 pixels, such as an avatar or a dot. */
  icon?: ReactNode;
}

export interface FilterField {
  id: string;
  label: string;
  /** What people compare it with. */
  type: "options" | "text" | "number" | "date";
  options?: FilterOption[];
  /** Written after a number, such as "kg". */
  unit?: string;
}

export interface FilterBarProps {
  fields: FilterField[];
  value?: Filter[];
  defaultValue?: Filter[];
  onValueChange?: (value: Filter[]) => void;
  /** How to write days and numbers. */
  locale?: string;
  /** Goes at the end of the row, such as the number of results. */
  children?: ReactNode;
  "aria-label"?: string;
  className?: string;
}

const operators: Record<FilterField["type"], FilterOperator[]> = {
  options: ["is", "is-not"],
  text: ["contains"],
  number: ["at-least", "at-most"],
  date: ["from", "until"],
};
const words: Record<FilterOperator, string> = { is: "is", "is-not": "is not", contains: "contains", "at-least": "at least", "at-most": "at most", from: "from", until: "until" };

const row =
  "flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 text-left text-base outline-hidden select-none sm:text-sm pointer-coarse:min-h-11";

export function FilterBar({ fields, value: controlled, defaultValue = [], onValueChange, locale = "en-US", children, "aria-label": label = "Filters", className }: FilterBarProps) {
  const [inner, setInner] = useState(defaultValue);
  const filters = controlled ?? inner;
  const [open, setOpen] = useState<string>();
  // The last option was taken out while its list is open. The filter is off, but it stays here until the list closes.
  const [emptied, setEmptied] = useState<{ filter: Filter; place: number }>();
  const shownFilters = emptied ? filters.toSpliced(emptied.place, 0, emptied.filter) : filters;
  const bar = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);

  const same = (a: Filter, b: Filter) => a.field === b.field && a.operator === b.operator;
  // Not the operator: changing "is" to "is not" must not draw the filter again, or the keyboard would lose its place.
  const key = (filter: Filter, place: number) => `${filter.field} ${shownFilters.slice(0, place).filter(({ field }) => field === filter.field).length}`;

  function change(next: Filter[]) {
    setInner(next);
    onValueChange?.(next);
  }
  /** One filter for each field and operator. An empty one goes away. */
  function put(filter: Filter) {
    const isEmpty = Array.isArray(filter.value) ? !filter.value.length : filter.value === "";
    const place = filters.findIndex((one) => same(one, filter));
    if (isEmpty) change(filters.filter((one) => !same(one, filter)));
    else change(place < 0 ? [...filters, filter] : filters.with(place, filter));
  }
  function edit(before: Filter, next: Filter) {
    const place = shownFilters.indexOf(before);
    if (Array.isArray(next.value) ? next.value.length : next.value !== "") {
      setEmptied(undefined);
      change(before === emptied?.filter ? filters.toSpliced(place, 0, next) : filters.with(place, next));
    } else if (Array.isArray(next.value)) {
      setEmptied({ filter: next, place });
      change(filters.filter((one) => one !== before));
    } else remove(before);
  }
  function remove(filter: Filter) {
    const place = shownFilters.indexOf(filter);
    if (filters.includes(filter)) change(filters.filter((one) => one !== filter));
    setEmptied(undefined);
    setOpen(undefined);
    // The focus goes to the next filter, or to the button when there is none.
    requestAnimationFrame(() => {
      const left = bar.current?.querySelectorAll<HTMLElement>("[data-filter-value]");
      (left?.[Math.min(place, left.length - 1)] ?? addButton.current)?.focus();
    });
  }

  function write(field: FilterField, { value }: Filter) {
    if (field.type === "options") {
      const chosen = (value as string[]).map((one) => field.options?.find((option) => option.value === one)?.label ?? one);
      return chosen.length > 2 ? `${chosen[0]} and ${chosen.length - 1} more` : chosen.join(" or ");
    }
    if (field.type === "number") return `${new Intl.NumberFormat(locale).format(Number(value))}${field.unit ? ` ${field.unit}` : ""}`;
    if (field.type === "date") return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00Z`));
    return `“${value}”`;
  }

  return (
    <div ref={bar} data-slot="filter-bar" role="group" aria-label={label} className={cn("flex w-full flex-wrap items-center gap-2 text-sm", className)}>
      {shownFilters.map((filter, place) => {
        const field = fields.find(({ id }) => id === filter.field);
        if (!field) return null;
        const id = key(filter, place);
        const choices = operators[field.type];
        const shown = write(field, filter) || "nothing";
        return (
          <div
            key={id}
            role="group"
            aria-label={`${field.label} ${words[filter.operator]} ${shown}`}
            onKeyDown={(event) => {
              if (event.key !== "Backspace" && event.key !== "Delete") return;
              // An open list or menu has these keys for itself.
              if (!event.currentTarget.contains(event.target as Node)) return;
              event.preventDefault();
              remove(filter);
            }}
            className="flex h-8 max-w-full min-w-0 items-stretch rounded-md bg-secondary transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] *:outline-ring *:focus-visible:z-10 *:focus-visible:outline-2 *:focus-visible:-outline-offset-1 starting:scale-95 starting:opacity-0 motion-reduce:transition-none"
          >
            <span className="flex shrink-0 items-center pl-2.5 text-muted-foreground">{field.label}</span>
            {choices.length > 1 ? (
              <DropdownMenu>
                <DropdownMenuTrigger aria-label={`${field.label}: ${words[filter.operator]}`} className="min-w-6 shrink-0 cursor-pointer rounded-sm px-1.5 text-muted-foreground transition-colors hover:text-foreground data-popup-open:text-foreground">
                  {words[filter.operator]}
                </DropdownMenuTrigger>
                <DropdownMenuContent className="min-w-32">
                  {choices.map((operator) => (
                    <DropdownMenuCheckbox
                      key={operator}
                      closeOnClick
                      checked={operator === filter.operator}
                      disabled={operator !== filter.operator && filters.some((one) => one.field === field.id && one.operator === operator)}
                      onCheckedChange={() => operator !== filter.operator && change(filters.map((one) => (one === filter ? { ...one, operator } : one)))}
                    >
                      {words[operator]}
                    </DropdownMenuCheckbox>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <span className="flex shrink-0 items-center px-1.5 text-muted-foreground">{words[filter.operator]}</span>
            )}
            <Popover
              open={open === id}
              onOpenChange={(isOpen) => {
                if (!isOpen && filter === emptied?.filter) remove(filter);
                else setOpen(isOpen ? id : undefined);
              }}
            >
              <PopoverTrigger data-filter-value aria-label={`${field.label}: ${shown}. Change`} className="flex min-w-0 cursor-pointer items-center rounded-sm pr-1 font-medium">
                <span className="truncate">{shown}</span>
              </PopoverTrigger>
              <PopoverContent align="start" aria-label={field.label} className={cn("rounded-lg p-1", field.type === "date" ? "w-auto p-3" : "w-60")}>
                <ValueForm field={field} filter={filter} locale={locale} onChange={(next) => edit(filter, next)} onDone={() => setOpen(undefined)} />
              </PopoverContent>
            </Popover>
            <button
              type="button"
              aria-label={`Remove ${field.label.toLowerCase()} filter`}
              onClick={() => remove(filter)}
              className="grid w-7 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <Icon path="M18 6 6 18M6 6l12 12" className="size-3.5" />
            </button>
          </div>
        );
      })}

      <Popover open={open === "add"} onOpenChange={(isOpen) => setOpen(isOpen ? "add" : undefined)}>
        <PopoverTrigger
          render={<Button ref={addButton} variant={filters.length ? "ghost" : "secondary"} size="sm" className="px-2.5 text-sm" />}
        >
          <Icon path={filters.length ? "M12 5v14M5 12h14" : "M4 7h16M7 12h10M10 17h4"} />
          {filters.length ? "Add filter" : "Filter"}
        </PopoverTrigger>
        <PopoverContent align="start" aria-label="Add a filter" className="w-64 rounded-lg p-0">
          <AddForm fields={fields} filters={filters} locale={locale} onPut={put} onDone={() => setOpen(undefined)} />
        </PopoverContent>
      </Popover>

      {filters.length > 1 && (
        <Button
          variant="ghost"
          size="sm"
          className="px-2.5 text-sm"
          onClick={() => {
            change([]);
            addButton.current?.focus();
          }}
        >
          Clear
        </Button>
      )}
      {/* On a phone it has its own line, at the start like the filters. */}
      {children && <div className="ml-auto text-muted-foreground max-sm:ml-0 max-sm:basis-full max-sm:pt-1">{children}</div>}
    </div>
  );
}

interface Choice {
  id: string;
  field: FilterField;
  /** Without it, the row opens the whole field. */
  option?: FilterOption;
}

/** One search over all fields and all their values, so "open" finds Status, Open. */
function AddForm({ fields, filters, locale, onPut, onDone }: { fields: FilterField[]; filters: Filter[]; locale: string; onPut: (filter: Filter) => void; onDone: () => void }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [field, setField] = useState<FilterField>();
  const [marked, setMarked] = useState(0);

  if (field) {
    const used = filters.filter((one) => one.field === field.id);
    // Options that are chosen already open again. A number or a day gets its other end, so "at least" is followed by "at most".
    const operator = operators[field.type].find((one) => !used.some((filter) => filter.operator === one)) ?? operators[field.type][0];
    const filter = used.find((one) => field.type === "options" || one.operator === operator) ?? { field: field.id, operator, value: field.type === "options" ? [] : "" };
    return (
      <div className={field.type === "date" ? "p-3" : "p-1"}>
        <button type="button" onClick={() => setField(undefined)} className={cn(row, "text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2")}>
          <Icon path="m15 6-6 6 6 6" />
          {field.label}
          {field.type === "date" && ` ${words[filter.operator]}`}
        </button>
        <ValueForm field={field} filter={filter} locale={locale} onChange={onPut} onDone={onDone} />
      </div>
    );
  }

  const text = query.trim().toLowerCase();
  const choices: Choice[] = fields.filter(({ label }) => label.toLowerCase().includes(text)).map((one) => ({ id: one.id, field: one }));
  if (text) {
    for (const one of fields) {
      for (const option of one.options ?? []) if (`${one.label} ${option.label}`.toLowerCase().includes(text) && option.label.toLowerCase().includes(text)) choices.push({ id: `${one.id} ${option.value}`, field: one, option });
    }
  }
  const current = choices[Math.min(marked, choices.length - 1)];

  function choose({ field: chosen, option }: Choice) {
    if (!option) {
      setField(chosen);
      return;
    }
    const before = filters.find((one) => one.field === chosen.id && one.operator === "is");
    const values = (before?.value ?? []) as string[];
    if (!values.includes(option.value)) onPut({ field: chosen.id, operator: "is", value: [...values, option.value] });
    onDone();
  }
  function press(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing || !choices.length) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) setMarked((Math.min(marked, choices.length - 1) + step + choices.length) % choices.length);
    else if (event.key === "Enter") choose(current);
    else return;
    event.preventDefault();
  }

  return (
    <>
      <input
        role="combobox"
        aria-label="Find a filter"
        aria-expanded="true"
        aria-controls={`${id}list`}
        aria-autocomplete="list"
        aria-activedescendant={current && `${id}${choices.indexOf(current)}`}
        placeholder="Filter by"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setMarked(0);
        }}
        onKeyDown={press}
        className="h-10 w-full border-b bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
      />
      <div id={`${id}list`} role="listbox" aria-label="Filters" className="max-h-72 overflow-y-auto overscroll-contain p-1 empty:hidden">
        {choices.map((choice, index) => (
          <div
            key={choice.id}
            id={`${id}${index}`}
            ref={choice === current ? (element) => element?.scrollIntoView({ block: "nearest" }) : undefined}
            role="option"
            aria-selected={choice === current}
            onPointerMove={() => choice !== current && setMarked(index)}
            onClick={() => choose(choice)}
            className={cn(row, "aria-selected:bg-accent")}
          >
            {choice.option ? (
              <>
                {choice.option.icon}
                <span className="truncate">{choice.option.label}</span>
                <span className="ml-auto shrink-0 text-muted-foreground">{choice.field.label}</span>
              </>
            ) : (
              <>
                <span className="truncate">{choice.field.label}</span>
                <Icon path="m9 6 6 6-6 6" className="ml-auto size-3.5 text-muted-foreground" />
              </>
            )}
          </div>
        ))}
      </div>
      {!choices.length && <p className="px-3 py-2.5 text-muted-foreground">Nothing to filter by with “{query.trim()}”.</p>}
    </>
  );
}

const focusDay = (element: HTMLElement | null) => {
  requestAnimationFrame(() => element?.querySelector<HTMLElement>("[role=gridcell] [tabindex='0']")?.focus({ preventScroll: true }));
};

/** Reads "1,250" as people of that language write it. A comma or a point that does not split thousands is the decimal sign. */
function readNumber(typed: string, locale: string) {
  const group = new Intl.NumberFormat(locale).formatToParts(1_234_567).find(({ type }) => type === "group")?.value ?? ",";
  const text = typed.replace(/[\s\u00a0\u202f'’]/g, "");
  const [whole, ...parts] = text.split(group);
  const isGrouped = /^-?\d{1,3}$/.test(whole) && parts.every((part, index) => (index < parts.length - 1 ? /^\d{2,3}$/ : /^\d{3}([.,]\d*)?$/).test(part));
  return Number((isGrouped ? whole + parts.join("") : text).replace(",", "."));
}

/** Where people choose or type what the field is compared with. The list behind changes while they do. */
function ValueForm({ field, filter, locale, onChange, onDone }: { field: FilterField; filter: Filter; locale: string; onChange: (filter: Filter) => void; onDone: () => void }) {
  const [text, setText] = useState(typeof filter.value === "number" ? new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 20 }).format(filter.value) : String(filter.value));
  const [query, setQuery] = useState("");

  if (field.type === "date") {
    return (
      // The focus starts on the day, so the arrow keys work at once.
      <div ref={focusDay}>
        <Calendar
          value={String(filter.value) || null}
          onValueChange={(day) => {
            if (!day) return;
            onChange({ ...filter, value: day });
            onDone();
          }}
        />
      </div>
    );
  }

  if (field.type === "options") {
    const values = filter.value as string[];
    const options = (field.options ?? []).filter(({ label }) => label.toLowerCase().includes(query.trim().toLowerCase()));
    return (
      <>
        {(field.options?.length ?? 0) > 8 && <Input aria-label={`Find in ${field.label.toLowerCase()}`} placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} className="mb-1 h-8" />}
        <div
          role="group"
          aria-label={field.label}
          onKeyDown={(event) => {
            const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
            if (!step) return;
            event.preventDefault();
            const buttons = [...event.currentTarget.querySelectorAll("button")];
            buttons[(buttons.indexOf(event.target as HTMLButtonElement) + step + buttons.length) % buttons.length]?.focus();
          }}
          className="max-h-64 overflow-y-auto overscroll-contain"
        >
          {options.map((option, index) => {
            const isOn = values.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                role="checkbox"
                aria-checked={isOn}
                autoFocus={index === 0 && (field.options?.length ?? 0) <= 8}
                onClick={() => onChange({ ...filter, value: isOn ? values.filter((one) => one !== option.value) : [...values, option.value] })}
                className={cn(row, "group outline-ring hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2")}
              >
                <span className="grid size-4.5 shrink-0 place-items-center rounded-[5px] border border-muted-foreground/70 transition-colors group-aria-checked:border-primary group-aria-checked:bg-primary group-aria-checked:text-primary-foreground">
                  {isOn && <Icon path="M20 6 9 17l-5-5" className="size-3.5" />}
                </span>
                {option.icon}
                <span className="truncate">{option.label}</span>
              </button>
            );
          })}
          {!options.length && <p className="px-2 py-1.5 text-muted-foreground">Nothing found.</p>}
        </div>
      </>
    );
  }

  const isNumber = field.type === "number";
  const number = readNumber(text, locale);
  const isWrong = isNumber && text.trim() !== "" && !Number.isFinite(number);
  return (
    <form
      noValidate
      className="grid gap-2 p-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (isWrong) return;
        const next = text.trim();
        onChange({ ...filter, value: isNumber && next ? number : next });
        onDone();
      }}
    >
      <label className="grid gap-1.5">
        <span className="text-muted-foreground first-letter:uppercase">
          {words[filter.operator]}
          {field.unit && ` (${field.unit})`}
        </span>
        <Input autoFocus inputMode={isNumber ? "decimal" : undefined} value={text} aria-invalid={isWrong || undefined} onFocus={(event) => event.target.select()} onChange={(event) => setText(event.target.value)} />
      </label>
      {isWrong && (
        <p role="alert" className="text-destructive">
          Type a number.
        </p>
      )}
      <Button type="submit" size="sm">
        {filter.value === "" ? "Add filter" : "Change filter"}
      </Button>
    </form>
  );
}

function Icon({ path, className = "size-4" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
