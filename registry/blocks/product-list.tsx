"use client";

import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { moneyWriter } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { EmptyState } from "@/components/presets/empty-state";
import { ProductCard } from "@/components/presets/product-list-card";
import { Filters } from "@/components/presets/product-list-filters";
import { countMatches, findColor, type ListFilters, matches, noFilters, type Sort, sortProducts } from "@/components/presets/product-list-match";
import type { ShopProduct } from "@/components/presets/product-page-shop";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

const sorts: { value: Sort; label: string }[] = [
  { value: "new", label: "Newest" },
  { value: "rating", label: "Best rated" },
  { value: "low", label: "Lowest price" },
  { value: "high", label: "Highest price" },
];
const columns = "grid grid-cols-2 gap-x-3 gap-y-8 @2xl:grid-cols-3 @2xl:gap-x-5 @2xl:gap-y-10";

const none: ShopProduct[] = [];

export interface ProductListProps {
  /** Leave it out while you load. */
  products?: ShopProduct[];
  title?: string;
  /** The address of a product. The color is the one that shows on its card. */
  hrefOf: (product: ShopProduct, color: string) => string;
  /** How many show at first, and how many more with each press. */
  pageSize?: number;
  currency?: string;
  locale?: string;
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
}

/** Products to browse, with filters beside them. On a phone the filters are in a sheet. */
export function ProductList({
  products: given,
  title = "Products",
  hrefOf,
  pageSize = 12,
  currency = "USD",
  locale = "en-US",
  loading: isLoading,
  onRetry,
}: ProductListProps) {
  const products = given ?? none;
  const loading = isLoading || (!given && !onRetry);
  const [filters, setFilters] = useState<ListFilters>(noFilters);
  const [sort, setSort] = useState<Sort>("new");
  const [limit, setLimit] = useState(pageSize);
  const list = useRef<HTMLUListElement>(null);
  const active = useRef<HTMLUListElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // The filters only have round prices.
  const money = moneyWriter(locale, currency, { maximumFractionDigits: 0 });
  const count = new Intl.NumberFormat(locale);
  const many = (number: number) => `${count.format(number)} ${number === 1 ? "product" : "products"}`;
  const found = sortProducts(products.filter((product) => matches(product, filters)), sort);
  const shown = found.slice(0, limit);

  function change(next: ListFilters) {
    setFilters(next);
    setLimit(pageSize);
  }

  const tags = [
    ...filters.sizes.map((size) => ({ key: `size ${size}`, label: size, without: { ...filters, sizes: filters.sizes.filter((one) => one !== size) } })),
    ...filters.colors.map((color) => ({ key: `color ${color}`, label: color, without: { ...filters, colors: filters.colors.filter((one) => one !== color) } })),
    ...(filters.price ? [{ key: "price", label: filters.price[0] === filters.price[1] ? money(filters.price[0]) : `${money(filters.price[0])} to ${money(filters.price[1])}`, without: { ...filters, price: undefined } }] : []),
  ];

  /** What was pressed goes away, so the focus moves to what takes its place. */
  function removeTag(without: ListFilters, position: number) {
    flushSync(() => change(without));
    const buttons = active.current?.querySelectorAll<HTMLElement>("[data-tag]") ?? [];
    (buttons[Math.min(position, buttons.length - 1)] ?? heading.current)?.focus();
  }
  function clear() {
    flushSync(() => change(noFilters));
    heading.current?.focus({ preventScroll: true });
  }
  function showMore() {
    flushSync(() => setLimit(limit + pageSize));
    list.current?.querySelectorAll<HTMLElement>("[data-product-link]")[limit]?.focus({ preventScroll: true });
  }

  const choices = <Filters products={products} filters={filters} onChange={change} money={money} currency={currency} locale={locale} />;

  let body: ReactNode;
  if (loading) body = <Loading />;
  else if (onRetry) {
    body = <EmptyState kind="error" as="h2" title="The products did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} className="py-20" />;
  } else if (!products.length) {
    body = <EmptyState as="h2" title="Nothing here yet" description="We are filling the shelves. Come back soon." className="py-20" />;
  } else if (!found.length) {
    // The filters that stand in the way, the most helpful one first.
    const ways = tags.map((tag) => ({ ...tag, finds: countMatches(products, tag.without) })).filter(({ finds }) => finds > 0).sort((a, b) => b.finds - a.finds);
    body = (
      <EmptyState
        kind="no-results"
        as="h2"
        title="Nothing fits all of this"
        description={ways.length ? "Leave one thing out, or start again." : "Start again with fewer filters."}
        action={
          <>
            {ways.slice(0, 3).map(({ key, label, without, finds }) => (
              <Button
                key={key}
                variant="secondary"
                onClick={() => {
                  flushSync(() => change(without));
                  heading.current?.focus({ preventScroll: true });
                }}
              >
                Without {label}: {many(finds)}
              </Button>
            ))}
            <Button variant={ways.length ? "ghost" : "secondary"} onClick={clear}>
              Clear all
            </Button>
          </>
        }
        className="py-20"
      />
    );
  } else {
    body = (
      <>
        <ul ref={list} className={columns}>
          {shown.map((product) => (
            <li key={product.id} className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
              <ProductCard product={product} color={(findColor(product, filters) ?? product.colors[0]).id} hrefOf={hrefOf} money={moneyWriter(locale, currency)} locale={locale} />
            </li>
          ))}
        </ul>
        {found.length > pageSize && (
          <div className="mt-12 flex flex-col items-center gap-4 text-sm">
            <p className="text-muted-foreground tabular-nums">
              {count.format(shown.length)} of {many(found.length)}
            </p>
            <span aria-hidden="true" className="h-1 w-40 overflow-hidden rounded-full bg-secondary">
              <span className="block h-full origin-left rounded-full bg-primary transition-[scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none" style={{ scale: `${shown.length / found.length} 1` }} />
            </span>
            {shown.length < found.length && (
              <Button variant="secondary" size="lg" onClick={showMore}>
                Show {count.format(Math.min(pageSize, found.length - shown.length))} more
              </Button>
            )}
          </div>
        )}
      </>
    );
  }

  const isReady = !loading && !onRetry && products.length > 0;

  return (
    <div data-slot="product-list" className="@container w-full max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-4">
        <div className="min-w-0">
          <h1 ref={heading} tabIndex={-1} className="rounded-sm text-3xl font-semibold tracking-tight text-balance outline-hidden">
            {title}
          </h1>
          <p role="status" className="mt-1 min-h-5 text-sm text-muted-foreground tabular-nums">
            {loading ? "Loading the products" : isReady && many(found.length)}
          </p>
        </div>
        {isReady && (
          <div className="flex gap-2 @max-3xl:w-full">
            <Drawer snapPoints={[0.85, 1]}>
              <DrawerTrigger render={<Button variant="secondary" className="@max-3xl:h-11 @max-3xl:flex-1 @3xl:hidden" />}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 8h8M18 8h2M4 16h2M12 16h8" />
                  <circle cx="15" cy="8" r="3" />
                  <circle cx="9" cy="16" r="3" />
                </svg>
                Filters
                {tags.length > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">
                    {tags.length}
                    <span className="sr-only"> in use</span>
                  </span>
                )}
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Filters</DrawerTitle>
                </DrawerHeader>
                <DrawerBody className="pt-1">{choices}</DrawerBody>
                <DrawerFooter className="justify-between">
                  <Button variant="ghost" size="lg" disabled={!tags.length} focusableWhenDisabled onClick={() => change(noFilters)}>
                    Clear all
                  </Button>
                  <DrawerClose render={<Button size="lg" className="flex-1" />}>{found.length ? `Show ${many(found.length)}` : "Nothing found"}</DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
            <Select
              items={sorts}
              value={sort}
              onValueChange={(next) => {
                if (!next) return;
                setSort(next);
                setLimit(pageSize);
              }}
            >
              <SelectTrigger aria-label="Order" className="w-40 @max-3xl:h-11 @max-3xl:w-auto @max-3xl:flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sorts.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className={cn("mt-6 grid gap-x-10", (isReady || loading) && "@3xl:grid-cols-[13rem_minmax(0,1fr)]")}>
        {(isReady || loading) && (
          <aside aria-label="Filters" className="self-start @max-3xl:hidden">
            {loading ? <Skeleton className="h-96 rounded-xl" /> : choices}
          </aside>
        )}
        <div className="min-w-0">
          {tags.length > 0 && (
            <ul ref={active} aria-label="Filters in use" className="mb-5 flex flex-wrap items-center gap-2">
              {tags.map(({ key, label, without }, position) => (
                <li key={key} className="transition-[opacity,scale] duration-200 motion-reduce:transition-none starting:scale-90 starting:opacity-0">
                  <button
                    type="button"
                    data-tag=""
                    aria-label={`Remove ${label}`}
                    onClick={() => removeTag(without, position)}
                    className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-chosen pr-2.5 pl-3.5 text-sm font-medium text-chosen-ink outline-ring transition-colors hover:bg-chosen/70 focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:h-10"
                  >
                    {label}
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </li>
              ))}
              {tags.length > 1 && (
                <li>
                  <Button variant="ghost" size="sm" onClick={clear} className="pointer-coarse:h-10">
                    Clear all
                  </Button>
                </li>
              )}
            </ul>
          )}
          {body}
        </div>
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div aria-hidden="true" className={columns}>
      {["one", "two", "three", "four", "five", "six"].map((key) => (
        <div key={key} className="flex flex-col gap-3">
          <Skeleton className="aspect-4/5 h-auto rounded-xl" />
          <Skeleton className="w-3/4" />
          <Skeleton className="w-1/3" />
        </div>
      ))}
    </div>
  );
}
