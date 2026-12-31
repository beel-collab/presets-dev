"use client";

import { type KeyboardEvent, useLayoutEffect, useRef } from "react";
import { moneyWriter } from "@/components/presets/billing-money";
import { Badge } from "@/components/presets/badge";
import { Checkbox } from "@/components/presets/checkbox";
import { countStock, currency, levelOf, locale, priceRange, type Product } from "@/components/presets/products-stock";
import { cn } from "@/lib/utils";

const money = moneyWriter(locale, currency);
const count = new Intl.NumberFormat(locale).format;

export const nameOf = ({ name }: Product) => name.trim() || "New product";

function writePrice(product: Product) {
  if (product.price === null) return "No price";
  const [low, high] = priceRange(product);
  return low === high ? money(low) : `From ${money(low)}`;
}

/** Such as "Black M: 3 left", or "3 low, 1 sold out" when there are more. */
export function describeStock(product: Product) {
  const { variants, lowAt } = product;
  const { total, low, out } = countStock(product);
  if (low + out === 0) return `${count(total)} in stock`;
  if (total === 0) return "Sold out";
  if (variants.length === 1) return `${count(total)} left`;
  if (low + out === 1) {
    const { values, stock } = variants.find((variant) => levelOf(variant.stock, lowAt) !== "enough") ?? variants[0];
    return stock ? `${values.join(" ")}: ${count(stock)} left` : `${values.join(" ")} sold out`;
  }
  return [low && `${low} low`, out && `${out} sold out`].filter(Boolean).join(", ");
}

export interface ProductsListProps {
  products: Product[];
  view: "list" | "grid";
  selected: ReadonlySet<string>;
  /** With Shift, everything between the last one and this one. */
  onSelect: (id: string, isOn: boolean, withShift: boolean) => void;
  /** The one that is open beside the list. */
  open?: string;
  onOpen: (id: string) => void;
  /** Products with changes that are not saved. */
  unsaved: string[];
  tabStop?: string;
  onTabStop: (id: string) => void;
}

/** The same products as rows or as cards. */
export function ProductsList({ products, view, selected, onSelect, open, onOpen, unsaved, tabStop, onTabStop }: ProductsListProps) {
  const list = useRef<HTMLUListElement>(null);
  const stop = products.some(({ id }) => id === tabStop) ? tabStop : products[0]?.id;
  const isGrid = view === "grid";
  useGlide(list, `${view} ${products.map(({ id }) => id).join()}`, view);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const row = (event.target as HTMLElement).closest<HTMLElement>("[data-product]");
    if (!row || !list.current) return;
    const rows = [...list.current.children] as HTMLElement[];
    const at = rows.indexOf(row);
    // In the grid, up and down go to the card above and below.
    const perLine = isGrid ? rows.filter(({ offsetTop }) => offsetTop === rows[0].offsetTop).length : 1;
    const step = { ArrowDown: perLine, ArrowUp: -perLine, ...(isGrid && { ArrowRight: 1, ArrowLeft: -1 }), Home: -at, End: rows.length - 1 - at }[event.key];
    const next = step === undefined ? undefined : rows[at + step];
    if (step === undefined) return;
    event.preventDefault();
    if (!next) return;
    const isBox = (event.target as HTMLElement).matches("[role=checkbox]");
    next.querySelector<HTMLElement>(isBox ? "[role=checkbox]" : "[data-open]")?.focus();
    // With Shift, the next one becomes like this one.
    if (event.shiftKey) onSelect(next.dataset.product ?? "", selected.has(row.dataset.product ?? ""), false);
  }

  return (
    <ul
      ref={list}
      aria-label="Products"
      onKeyDown={onKeyDown}
      // Shift and a click would mark the text as well.
      onMouseDown={(event) => event.shiftKey && event.preventDefault()}
      className={cn(isGrid ? "grid grid-cols-2 gap-x-3 gap-y-5 px-4 pt-4 @2xl/list:grid-cols-3 @2xl/list:gap-x-4 @2xl/list:px-6 @4xl/list:grid-cols-4" : "space-y-0.5 px-2 pt-2 @2xl/list:px-4")}
    >
      {products.map((product) => {
        const { id, photos } = product;
        const name = nameOf(product);
        const { low, out } = countStock(product);
        const isSelected = selected.has(id);
        const box = (
          <Checkbox
            aria-label={`Select ${name}`}
            checked={isSelected}
            tabIndex={id === stop ? 0 : -1}
            onFocus={() => onTabStop(id)}
            onCheckedChange={(isOn, { event }) => onSelect(id, isOn, (event as MouseEvent).shiftKey === true)}
            className={cn("z-10 bg-background", isGrid && "absolute top-2.5 left-2.5 transition-opacity [@media(hover:hover)]:not-data-checked:not-focus-visible:not-group-hover/product:opacity-0")}
          />
        );
        const button = (
          <button
            type="button"
            data-open
            aria-current={id === open || undefined}
            tabIndex={id === stop ? 0 : -1}
            onFocus={() => onTabStop(id)}
            onClick={() => onOpen(id)}
            // Its area covers the whole row, under the checkbox.
            className="block max-w-full cursor-pointer truncate text-left font-medium outline-ring after:absolute after:inset-0 after:rounded-md focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2"
          >
            {name}
          </button>
        );
        const marks = (
          <>
            {unsaved.includes(id) && <Badge variant="blue">Not saved</Badge>}
            {!product.isShown && <Badge variant="secondary">Hidden</Badge>}
          </>
        );
        const stock = <span className={cn("truncate", out > 0 ? "font-medium text-destructive" : low > 0 ? "font-medium text-orange-ink" : "text-muted-foreground")}>{describeStock(product)}</span>;

        return isGrid ? (
          <li key={id} data-product={id} className="group/product relative min-w-0 scroll-mt-28 scroll-mb-4 text-sm">
            <div className={cn("relative overflow-hidden rounded-xl bg-muted", isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background", id === open && "@3xl/products:ring-2 @3xl/products:ring-primary @3xl/products:ring-offset-2 @3xl/products:ring-offset-background")}>
              <Photo src={photos[0]} className="aspect-square w-full" />
            </div>
            {box}
            <div className="mt-2.5 flex items-center gap-2">
              <div className="min-w-0 flex-1">{button}</div>
              {marks}
            </div>
            <p className="mt-0.5 text-muted-foreground tabular-nums">{writePrice(product)}</p>
            <p className="mt-1.5 flex min-h-5 items-center gap-2 text-xs">
              {stock}
            </p>
          </li>
        ) : (
          <li
            key={id}
            data-product={id}
            className={cn(
              "relative flex scroll-mt-28 scroll-mb-4 items-center gap-3 rounded-lg p-2 text-sm transition-colors hover:bg-accent/60 @2xl/list:gap-4",
              isSelected && "bg-chosen/60 hover:bg-chosen/60",
              id === open && !isSelected && "@3xl/products:bg-accent @3xl/products:hover:bg-accent",
            )}
          >
            {box}
            <Photo src={photos[0]} className="size-14 rounded-md" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <div className="min-w-0">{button}</div>
                {marks}
              </div>
              <p className="mt-0.5 flex text-xs">{stock}</p>
            </div>
            <span className="shrink-0 text-right whitespace-nowrap tabular-nums">{writePrice(product)}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function Photo({ src, alt = "", className }: { src?: string; alt?: string; className?: string }) {
  if (!src) {
    return (
      <span className={cn("grid shrink-0 place-items-center bg-muted text-muted-foreground", className)}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v14H4zM4 16l4.5-4.5 4 4 2.5-2.5 5 5M15 9.5h.01" />
        </svg>
      </span>
    );
  }
  return (
    <img src={src} alt={alt} loading="lazy" draggable={false} className={cn("shrink-0 object-cover", className)} />
  );
}

/** Rows glide when their order changes, such as after new stock is saved. Between list and grid they do not. */
function useGlide(list: React.RefObject<HTMLElement | null>, order: string, view: string) {
  const before = useRef<{ view: string; places: Map<Element, [number, number]> }>(undefined);

  useLayoutEffect(() => {
    const rows = [...(list.current?.children ?? [])] as HTMLElement[];
    const last = before.current;
    before.current = { view, places: new Map(rows.map((row) => [row, [row.offsetLeft, row.offsetTop]])) };
    if (!last || last.view !== view || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const row of rows) {
      const from = last.places.get(row);
      const options = { duration: 350, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
      const [x, y] = from ? [from[0] - row.offsetLeft, from[1] - row.offsetTop] : [0, 0];
      if (!from) row.animate({ opacity: [0, 1] }, options);
      else if (x || y) row.animate({ transform: [`translate(${x}px, ${y}px)`, "none"] }, options);
    }
  }, [list, order, view]);
}
