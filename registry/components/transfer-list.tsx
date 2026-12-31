"use client";

import { Combobox } from "@base-ui/react/combobox";
import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { SortableList } from "@/components/presets/sortable-list";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface TransferItem {
  value: string;
  label: string;
  /** One short line under the name. People can search in it too. */
  description?: string;
  /** A small icon or an avatar before the name. */
  icon?: ReactNode;
  /** Items with the same group stand together under this heading. */
  group?: string;
  /** It stays as it is: chosen or not. */
  disabled?: boolean;
}

export interface TransferListProps extends Omit<ComponentProps<"div">, "defaultValue"> {
  items: readonly TransferItem[];
  /** The values that are chosen, in their order. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** The name of the list to choose from. */
  label: string;
  /** The name of the list with what was chosen. */
  chosenLabel: string;
  searchPlaceholder?: string;
  /** Lets people put what they chose in order. */
  sortable?: boolean;
  max?: number;
  /** Shown while nothing is chosen. */
  empty?: ReactNode;
  /** The form gets every chosen value under this name, in order. */
  name?: string;
}

const none: string[] = [];
const rowLook = "flex min-h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-base outline-hidden select-none sm:text-sm pointer-coarse:min-h-11";

export function TransferList({
  items,
  value: controlled,
  defaultValue = none,
  onValueChange,
  label,
  chosenLabel,
  searchPlaceholder = "Search",
  sortable = true,
  max = Infinity,
  empty = "Nothing chosen yet.",
  name,
  className,
  ref,
  ...props
}: TransferListProps) {
  const [value, setInner, root] = useFormValue<string[], HTMLDivElement>(controlled, defaultValue, ref);
  const [query, setQuery] = useState("");
  // Only for a narrow page, which shows one list at a time.
  const [side, setSide] = useState<"all" | "chosen">("all");
  // The rows that just came in fade in from the side of the list they came from.
  const [fresh, setFresh] = useState<string[]>(none);
  const search = useRef<HTMLInputElement>(null);
  const chosenBox = useRef<HTMLDivElement>(null);
  const { contains } = Combobox.useFilter({ multiple: true });

  const chosen = value.flatMap((one) => items.find((item) => item.value === one) ?? []);
  const found = query.trim() ? items.filter((item) => contains(item, query.trim(), ({ label, description = "" }) => `${label} ${description}`)) : items;
  const groups = [...new Set(found.map((item) => item.group))].map((group) => ({ group, items: found.filter((item) => item.group === group) }));
  const canAdd = found.filter((item) => !item.disabled && !value.includes(item.value));
  const canClear = chosen.some((item) => !item.disabled);
  const isFull = value.length >= max;

  function change(next: string[]) {
    const added = next.filter((one) => !value.includes(one));
    flushSync(() => {
      setFresh(added);
      setInner(next);
      onValueChange?.(next);
    });
    // New rows come in at the end, which may be out of view.
    if (added.length) chosenBox.current?.scrollTo({ top: chosenBox.current.scrollHeight });
  }

  function remove(item: TransferItem) {
    const index = value.indexOf(item.value);
    const rest = value.toSpliced(index, 1);
    change(rest);
    const buttons = chosenBox.current?.querySelectorAll<HTMLElement>("[data-remove]") ?? [];
    const next = [...buttons].find((button) => rest.indexOf(button.dataset.remove ?? "") >= index) ?? buttons[buttons.length - 1];
    if (next) next.focus();
    else focusSearch();
  }

  function focusSearch() {
    search.current?.focus();
    // On a narrow page the search is on the other side.
    if (document.activeElement !== search.current) chosenBox.current?.focus();
  }

  const drawChosen = (item: TransferItem) => (
    <div className={cn("flex items-center gap-2.5 transition-[opacity,translate] duration-200 motion-reduce:transition-none", fresh.includes(item.value) && "starting:-translate-x-3 starting:opacity-0")}>
      <ItemText item={item} />
      {item.disabled ? (
        <Lock />
      ) : (
        <button
          type="button"
          data-remove={item.value}
          aria-label={`Remove ${item.label}`}
          onClick={() => remove(item)}
          className="-me-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 pointer-coarse:size-10"
        >
          <Icon path="M18 6 6 18M6 6l12 12" />
        </button>
      )}
    </div>
  );

  return (
    <div ref={root} data-slot="transfer-list" className={cn("@container w-full", className)} {...props}>
      <SegmentedControl
        aria-label="List"
        value={side}
        onValueChange={setSide}
        options={[
          { value: "all", label: `${label} (${items.length})` },
          { value: "chosen", label: `${chosenLabel} (${value.length})` },
        ]}
        className="mb-3 w-full @xl:hidden"
      />
      <div className="grid h-101 grid-cols-1 overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-card-foreground @xl:grid-cols-2">
        <section aria-label={label} className={cn("flex min-h-0 min-w-0 flex-col @xl:flex", side === "chosen" && "hidden")}>
          <Combobox.Root<string, true, TransferItem>
            multiple
            inline
            open
            autoHighlight
            filter={null}
            items={groups}
            name={name}
            value={value}
            onValueChange={change}
            inputValue={query}
            // Choosing keeps the search, so people can take several of the same kind.
            onInputValueChange={(next, { reason }) => reason === "input-change" && setQuery(next)}
          >
            {/* On a narrow page the search and the button share one row. */}
            <div className="flex shrink-0 items-center border-b @xl:block">
              <Head title={label} count={items.length} className="@max-xl:order-last @max-xl:ps-0">
                {/* Adding only some of them would leave people guessing which ones. */}
                {value.length + canAdd.length <= max && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-me-1.5 px-2 text-muted-foreground"
                    disabled={canAdd.length === 0}
                    focusableWhenDisabled
                    onClick={() => change([...value, ...canAdd.map((item) => item.value)])}
                  >
                    {query.trim() && canAdd.length > 0 ? `Add ${canAdd.length} ${canAdd.length === 1 ? "match" : "matches"}` : "Add all"}
                  </Button>
                )}
              </Head>
              <label className="flex min-w-0 flex-1 items-center gap-2.5 px-4 text-muted-foreground @xl:border-t">
                <Icon path="m20 20-4-4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0" />
                <Combobox.Input
                  ref={search}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  onKeyDown={(event) => {
                    if (event.key !== "Escape") return;
                    // Escape clears the search, never what was chosen.
                    event.preventBaseUIHandler();
                    if (!query) return;
                    event.stopPropagation();
                    setQuery("");
                  }}
                  className="h-9 w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
                />
              </label>
            </div>
            {found.length === 0 && (
              <p role="status" className="px-4 py-5 text-center text-sm wrap-anywhere text-muted-foreground">
                Nothing matches “{query.trim()}”.
              </p>
            )}
            <Combobox.List aria-label={label} className="min-h-0 flex-1 scroll-pt-2 scroll-pb-8 overflow-y-auto overscroll-contain p-1.5 pb-5 mask-[linear-gradient(to_top,transparent,#000_1.75rem)] outline-hidden data-empty:hidden">
              {({ group, items: rows }: (typeof groups)[number]) => (
                <Combobox.Group key={group ?? ""} items={rows} className="pb-1.5 last:pb-0">
                  {group && <Combobox.GroupLabel className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground">{group}</Combobox.GroupLabel>}
                  <Combobox.Collection>
                    {(item: TransferItem) => (
                      <Combobox.Item
                        key={item.value}
                        value={item.value}
                        disabled={item.disabled || (isFull && !value.includes(item.value))}
                        className={cn(rowLook, "group cursor-pointer py-1.5 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-accent")}
                      >
                        <span className="grid size-4 shrink-0 place-items-center rounded-[5px] border border-muted-foreground/70 text-primary-foreground transition-colors group-data-[selected]:border-primary group-data-[selected]:bg-primary">
                          <Combobox.ItemIndicator>
                            <Icon className="size-3 stroke-[3.5]" path="M20 6 9 17l-5-5" />
                          </Combobox.ItemIndicator>
                        </span>
                        <ItemText item={item} />
                        {item.disabled && value.includes(item.value) && <Lock />}
                      </Combobox.Item>
                    )}
                  </Combobox.Collection>
                </Combobox.Group>
              )}
            </Combobox.List>
          </Combobox.Root>
        </section>

        <section aria-label={chosenLabel} className={cn("min-h-0 min-w-0 flex-col @xl:flex @xl:border-s", side === "chosen" ? "flex" : "hidden")}>
          <Head title={chosenLabel} count={max === Infinity ? value.length : `${value.length} of ${max}`}>
            {canClear && (
              <Button
                variant="ghost"
                size="sm"
                className="-me-1.5 px-2 text-muted-foreground"
                onClick={() => {
                  change(chosen.filter((item) => item.disabled).map((item) => item.value));
                  focusSearch();
                }}
              >
                Clear
              </Button>
            )}
          </Head>
          <div ref={chosenBox} tabIndex={-1} className="outline-none min-h-0 flex-1 overflow-y-auto overscroll-contain border-t p-1.5">
            {chosen.length === 0 ? (
              <p className="grid h-full place-items-center px-5 text-center text-sm text-balance text-muted-foreground">{empty}</p>
            ) : sortable ? (
              <SortableList
                label={chosenLabel}
                items={chosen.map((item) => ({ id: item.value, name: item.label, item }))}
                onItemsChange={(next) => change(next.map(({ id }) => id))}
                // Plain rows, like in the other list. The one that is picked up becomes a card.
                className={cn(
                  "gap-0 text-base sm:text-sm *:min-h-9 *:gap-0 *:rounded-md *:border-transparent *:bg-transparent *:ps-0 *:pe-2.5 pointer-coarse:*:min-h-11 *:[&>button]:size-8 pointer-coarse:*:[&>button]:size-11 *:[&>div]:py-0.5",
                  "*:hover:bg-accent *:has-[[aria-pressed=true]]:bg-popover",
                )}
              >
                {({ item }) => drawChosen(item)}
              </SortableList>
            ) : (
              <ul aria-label={chosenLabel}>
                {chosen.map((item) => (
                  <li key={item.value} className={cn(rowLook, "py-0.5 transition-colors hover:bg-accent *:flex-1")}>
                    {drawChosen(item)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
      <p role="status" className="sr-only">
        {value.length} chosen{isFull && `, ${max} is the most`}
      </p>
    </div>
  );
}

/** People cannot take this one out. */
function Lock() {
  return (
    <span role="img" aria-label="Cannot be removed" title="Cannot be removed" className="shrink-0 text-muted-foreground">
      <Icon className="size-3.5" path="M7 11V7.5a5 5 0 0 1 10 0V11M6.5 11h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-7A1.5 1.5 0 0 1 6.5 11" />
    </span>
  );
}

function Head({ title, count, className, children }: { title: string; count: number | string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex h-11 shrink-0 items-center gap-2 px-4 text-sm", className)}>
      <h3 className="truncate font-medium @max-xl:sr-only">{title}</h3>
      <span className={cn("shrink-0 text-muted-foreground tabular-nums", typeof count === "number" && "@max-xl:hidden")}>{count}</span>
      <span className="ms-auto shrink-0">{children}</span>
    </div>
  );
}

function ItemText({ item }: { item: TransferItem }) {
  return (
    <>
      {item.icon && (
        <span aria-hidden="true" className="shrink-0 text-muted-foreground [&_svg]:size-4">
          {item.icon}
        </span>
      )}
      <span className="grid min-w-0 flex-1">
        <span className="truncate">{item.label}</span>
        {item.description && <span className="truncate text-xs text-muted-foreground">{item.description}</span>}
      </span>
    </>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={cn("size-4 shrink-0", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
