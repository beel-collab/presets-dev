"use client";

import { Combobox } from "@base-ui/react/combobox";
import { type ReactNode, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BusyIcon, OptionAction, OptionActionItem, OptionMessage, type OptionSearchProps, useOptionSearch } from "@/components/presets/option-search";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface MultiSelectItem {
  value: string;
  label: string;
  /** A small picture before the label, 16 pixels, such as an avatar or a dot. */
  icon?: ReactNode;
  /** A second line in the list, such as an email. */
  description?: string;
  disabled?: boolean;
}

export interface MultiSelectProps extends OptionSearchProps<MultiSelectItem> {
  /** All options. With `search`: the ones before typing. Put the ones chosen at the start in it too, so their names show. */
  items: readonly MultiSelectItem[];
  /** The chosen values, in the order people chose them. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  searchPlaceholder?: string;
  /** Shown when nothing matches the search. */
  empty?: ReactNode;
  /** With `search`: shown before typing when there are no `items`. */
  hint?: ReactNode;
  /** The form field name. The form gets one entry for each value. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  "aria-label"?: string;
  className?: string;
}

/** Room for "+99" after the last chip. */
const moreWidth = 34;
const gap = 4;
const none: string[] = [];

const footerButton =
  "h-7 cursor-pointer rounded-(--radius-button) px-2 font-medium text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 disabled:invisible";

export function MultiSelect({
  items,
  value: controlled,
  defaultValue = [],
  onValueChange,
  placeholder = "Choose",
  searchPlaceholder = "Search",
  empty = "No matches.",
  hint,
  search,
  minLetters,
  onCreate,
  className,
  "aria-label": ariaLabel,
  ...props
}: MultiSelectProps) {
  const [value, setInner, trigger] = useFormValue<string[], HTMLButtonElement>(controlled, defaultValue);
  // In a list that scrolls, the chosen ones come first, so opening it shows what is behind "+3".
  // While it is open the order stays the same.
  const [frozen, setFrozen] = useState<string[] | null>(null);
  const first = frozen ?? (items.length > 8 || search ? value : none);
  const [justCreated, setJustCreated] = useState("");
  const actions = useRef<Combobox.Root.Actions>(null);
  const { contains } = Combobox.useFilter({ multiple: true });

  // Options that were chosen from an answer or created. They keep their name when the list no longer has them.
  const [kept, setKept] = useState<MultiSelectItem[]>([]);
  const isLive = Boolean(search || onCreate);
  const { list, ...options } = useOptionSearch<MultiSelectItem>({
    search,
    minLetters,
    onCreate,
    items,
    chosen: kept,
    getLabel: (item) => item.label,
    getValue: (item) => item.value,
    onCreated(item, { untouched, leaving }) {
      setKept((all) => [...all, item]);
      if (!value.includes(item.value)) change([...value, item.value]);
      setJustCreated(item.value);
      if (untouched) options.reset();
      if (leaving) actions.current?.close();
    },
  });

  const byValue = useMemo(() => new Map([...kept, ...items].map((item) => [item.value, item])), [items, kept]);
  // Answers stay in the order of the server.
  const { isAnswer } = options;
  const collection = useMemo(() => {
    // A new option takes the place of the “Create” row, so the highlight stays on it.
    const rank = (item: MultiSelectItem) => (item.value === justCreated ? 2 : Number(first.includes(item.value)));
    const ordered = (first.length || justCreated) && !isAnswer ? [...list].sort((a, b) => rank(b) - rank(a)) : list;
    return Combobox.createItems(ordered, { getValue: (item) => item.value, getLabel: (item) => item.label });
  }, [list, first, justCreated, isAnswer]);

  // People could not choose a disabled option again, so it stays.
  const isFixed = (one: string) => Boolean(byValue.get(one)?.disabled);

  function change(wanted: string[]) {
    const next = [...value.filter((one) => wanted.includes(one) || isFixed(one)), ...wanted.filter((one) => !value.includes(one))];
    if (isLive) {
      const added = list.filter((item) => next.includes(item.value) && !kept.some((one) => one.value === item.value));
      if (added.length) setKept((all) => [...all, ...added]);
    }
    setInner(next);
    onValueChange?.(next);
  }

  const labels = value.map((one) => byValue.get(one)?.label ?? one);

  return (
    <Combobox.Root<string, true, MultiSelectItem>
      multiple
      autoHighlight
      items={collection}
      value={value}
      onValueChange={(next, details) => {
        if (!options.action || !next.includes(options.action.value)) return change(next);
        details.cancel();
        options.run(options.action);
      }}
      onOpenChange={(open, details) => {
        if (!open && (details.reason === "item-press" || options.holdOpen(details.reason))) details.cancel();
        else if (open) {
          setFrozen(first);
          setJustCreated("");
          if (isLive) options.start();
        }
      }}
      onOpenChangeComplete={(open) => {
        if (open) return;
        setFrozen(null);
        if (isLive) options.reset();
      }}
      {...(isLive && {
        inputValue: options.text,
        onInputValueChange: (text, { reason }) => (reason === "input-change" ? options.type(text) : reason === "input-clear" && options.start()),
        filter: search ? null : (item, query, toLabel) => item instanceof OptionAction || contains(item, query, toLabel),
        actionsRef: actions,
      })}
      {...props}
    >
      <Combobox.InputGroup
        data-slot="multi-select"
        className={cn(
          "relative h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full min-w-0 rounded-md border border-input bg-background text-base transition-colors sm:text-sm",
          "not-data-disabled:hover:border-ring/30 has-data-popup-open:border-ring/30 has-data-popup-open:[&~[data-slot=field-description]]:invisible has-aria-invalid:border-destructive data-disabled:opacity-50",
          className,
        )}
      >
        <Combobox.Trigger
          ref={trigger}
          aria-label={ariaLabel}
          data-slot="multi-select-trigger"
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "Backspace") return;
            // Some browsers go back a page on Backspace.
            event.preventDefault();
            const chips = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[data-chip=shown]");
            chips?.[chips.length - 1]?.focus();
          }}
          className={cn(
            "absolute inset-0 flex w-full cursor-pointer items-center justify-between gap-2 rounded-[inherit] px-3 text-left transition-colors select-none",
            "outline-ring focus-visible:outline-2 aria-invalid:outline-destructive data-disabled:cursor-not-allowed",
          )}
        >
          {labels.length === 0 ? (
            <span className="truncate text-muted-foreground">{placeholder}</span>
          ) : (
            <span className="sr-only">
              {labels.slice(0, 3).join(", ")}
              {labels.length > 3 && ` and ${labels.length - 3} more`}
            </span>
          )}
          <Icon className="ml-auto text-muted-foreground" path="m6 9 6 6 6-6" />
        </Combobox.Trigger>
        <Chips value={value} byValue={byValue} focusField={() => trigger.current?.focus()} />
      </Combobox.InputGroup>

      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} collisionPadding={8} className="z-50 outline-hidden">
          <Combobox.Popup
            data-slot="multi-select-content"
            aria-label={ariaLabel ?? placeholder}
            className={cn(
              "flex max-h-[min(22rem,var(--available-height))] pointer-coarse:max-h-[min(23.375rem,var(--available-height))] w-(--anchor-width) max-w-(--available-width) min-w-60 origin-(--transform-origin) flex-col rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-hidden",
              "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.95] data-starting-style:opacity-0 motion-reduce:transition-none",
            )}
          >
            <div className="flex shrink-0 items-center gap-2 border-b px-3.5 text-muted-foreground">
              <BusyIcon busy={options.searching} path="m20 20-4-4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0" />
              <Combobox.Input
                onKeyDown={options.onKeyDown}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                // 16px text on phones stops iOS from zooming in when the input is focused.
                className="h-9 w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
              />
            </div>
            {isLive ? (
              <OptionMessage options={options} hint={hint} empty={empty} />
            ) : (
              <Combobox.Empty className="px-3 py-3 text-sm text-muted-foreground empty:p-0">{empty}</Combobox.Empty>
            )}
            <Combobox.List className="min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-hidden data-empty:p-0">
              {(item: MultiSelectItem) =>
                item instanceof OptionAction ? (
                  <OptionActionItem key={item.value} action={item} value={item.value} />
                ) : (
                  <Combobox.Item
                    key={item.value}
                    value={item.value}
                    disabled={item.disabled}
                    data-slot="multi-select-item"
                    className={cn(
                      "group flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-base pointer-coarse:min-h-11 outline-hidden select-none sm:text-sm",
                      "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
                    )}
                  >
                    <span className="grid size-4 shrink-0 place-items-center rounded-[5px] border border-muted-foreground/70 text-primary-foreground group-data-[selected]:border-primary group-data-[selected]:bg-primary">
                      <Combobox.ItemIndicator>
                        <Icon className="size-3 stroke-[3.5]" path="M20 6 9 17l-5-5" />
                      </Combobox.ItemIndicator>
                    </span>
                    {item.icon}
                    <span className="grid min-w-0">
                      <span className="truncate">{item.label}</span>
                      {item.description && <span className="truncate text-xs text-muted-foreground">{item.description}</span>}
                    </span>
                  </Combobox.Item>
                )
              }
            </Combobox.List>
            <Footer value={value} canClear={!value.every(isFixed)} onChange={change} total={search ? (isAnswer ? Infinity : 0) : list.length - (options.action ? 1 : 0)} readOnly={props.readOnly} />
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}

interface ChipsProps {
  value: string[];
  byValue: Map<string, MultiSelectItem>;
  focusField: () => void;
}

/** One line of chips. The ones that do not fit are counted, so the field never grows. */
function Chips({ value, byValue, focusField }: ChipsProps) {
  const row = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(value.length);
  const [room, setRoom] = useState(20);
  const [firstValue] = useState(value);

  useLayoutEffect(() => {
    const element = row.current;
    if (!element) return;
    function measure() {
      const width = element!.clientWidth;
      const chips = [...element!.querySelectorAll<HTMLElement>("[data-chip]")];
      let used = 0;
      let count = 0;
      for (const chip of chips) {
        used += chip.offsetWidth + gap;
        const isLast = count === value.length - 1;
        if (used - gap > width - (isLast ? 0 : moreWidth)) break;
        count += 1;
      }
      setFits(Math.max(count, 1));
      setRoom(Math.ceil(width / 32) + 1);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [value, byValue, room]);

  const hidden = value.length - Math.min(fits, value.length);

  return (
    <Combobox.Chips
      ref={row}
      aria-label={value.length ? "Chosen. Backspace removes one" : undefined}
      className="pointer-events-none absolute inset-y-0 right-9 left-1.25 flex items-center gap-1 overflow-hidden"
    >
      {/* Chips past the end stay here, unseen, so their real width is known when there is room again. */}
      {value.slice(0, room).map((one, index) => {
        const item = byValue.get(one);
        const label = item?.label ?? one;
        const shown = index < fits;
        return (
          <Combobox.Chip
            key={one}
            role="group"
            aria-label={label}
            data-chip={shown ? "shown" : "hidden"}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === "Escape" || (event.key === "ArrowRight" && index === fits - 1)) {
                event.preventDefault();
                event.preventBaseUIHandler();
                focusField();
              }
              if (event.key === "Backspace" || event.key === "Delete") {
                // Some browsers go back a page on Backspace.
                event.preventDefault();
                // The next chip may not fit. Then the last one that does gets the focus, or the field when none are left.
                queueMicrotask(() => {
                  if (row.current?.contains(document.activeElement)) return;
                  const chips = row.current?.querySelectorAll<HTMLElement>("[data-chip=shown]");
                  if (chips?.length) chips[chips.length - 1].focus();
                  else focusField();
                });
              }
            }}
            className={cn(
              "group flex h-6 min-w-0 items-center gap-1.5 rounded-sm bg-secondary pl-2 text-xs font-medium text-secondary-foreground outline-hidden select-none data-disabled:pr-2 data-readonly:pr-2",
              item?.disabled && "pr-2",
              "transition-[opacity,scale] duration-150 focus:bg-primary focus:text-primary-foreground motion-reduce:transition-none",
              value !== firstValue && "starting:scale-95 starting:opacity-0",
              // A single chip gets shorter when the field is narrow. The others move into the count.
              shown ? (fits > 1 || value.length === 1 ? "max-w-full shrink-0" : "shrink") : "invisible absolute w-max",
            )}
          >
            {item?.icon}
            <span className="max-w-40 truncate">{label}</span>
            {!item?.disabled && (
              <Combobox.ChipRemove
                aria-label={`Remove ${label}`}
                className="pointer-events-auto -ml-1.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground group-focus:text-inherit hover:text-foreground group-data-readonly:hidden data-disabled:hidden"
              >
                <Icon className="size-3 stroke-[2.5]" path="M18 6 6 18M6 6l12 12" />
              </Combobox.ChipRemove>
            )}
          </Combobox.Chip>
        );
      })}
      {hidden > 0 && (
        <span aria-hidden="true" className="shrink-0 px-1 text-xs font-medium text-muted-foreground tabular-nums">
          +{hidden}
        </span>
      )}
    </Combobox.Chips>
  );
}

interface FooterProps {
  value: string[];
  canClear: boolean;
  onChange: (value: string[]) => void;
  /** How many options there are without a search. 0 when none knows. */
  total: number;
  readOnly?: boolean;
}

/** Works on what the search shows, and leaves the rest as it is. */
function Footer({ value, canClear, onChange, total, readOnly }: FooterProps) {
  const matches = Combobox.useFilteredItems<MultiSelectItem>().filter((item) => !(item instanceof OptionAction));
  const footer = useRef<HTMLDivElement>(null);
  const open = total ? matches.filter((item) => !item.disabled).map((item) => item.value) : [];
  const all = open.length > 0 && open.every((one) => value.includes(one));
  const what = matches.length < total ? `${open.length} ${open.length === 1 ? "match" : "matches"}` : "all";

  return (
    <div
      ref={footer}
      // Keeps the focus in the search, so people can go on typing.
      onMouseDown={(event) => event.preventDefault()}
      className={cn("flex shrink-0 items-center justify-between border-t p-1 text-xs", !open.length && !value.length && "sr-only")}
    >
      <button
        type="button"
        className={footerButton}
        disabled={open.length === 0 || readOnly}
        onClick={() => onChange(all ? value.filter((one) => !open.includes(one)) : [...new Set([...value, ...open])])}
      >
        {all ? "Unselect" : "Select"} {what}
      </button>
      <button
        type="button"
        className={cn(footerButton, "tabular-nums")}
        disabled={!canClear || readOnly}
        onClick={() => {
          onChange([]);
          footer.current?.parentElement?.querySelector("input")?.focus();
        }}
      >
        Clear {value.length}
      </button>
      <span role="status" className="sr-only">
        {value.length} chosen
      </span>
    </div>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={cn("size-4 shrink-0", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
