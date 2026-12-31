"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { ChipGroup } from "@/components/presets/chip-group";
import { EmptyState } from "@/components/presets/empty-state";
import { ProductsBulk } from "@/components/presets/products-bulk";
import { ProductsEditor } from "@/components/presets/products-editor";
import { nameOf, ProductsList } from "@/components/presets/products-list";
import { type ProductServer, useProducts } from "@/components/presets/products-state";
import { countStock, fitVariants, type Product, withPrice } from "@/components/presets/products-stock";
import { SearchField } from "@/components/presets/search-field";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { type SidebarFrame, SidebarLayout } from "@/components/presets/sidebar";
import { Skeleton } from "@/components/presets/skeleton";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";

const pageSize = 50;

/** The day where the reader is, such as "2026-12-21". Sweden writes days this way. */
const today = () => new Date().toLocaleDateString("sv");

const filters = [
  { id: "all", label: "All", test: () => true },
  { id: "low", label: "Low", test: (product: Product) => countStock(product).low > 0 },
  { id: "out", label: "Sold out", test: (product: Product) => countStock(product).out > 0 },
  { id: "hidden", label: "Hidden", test: ({ isShown }: Product) => !isShown },
];

const byName = (a: Product, b: Product) => a.name.localeCompare(b.name);
/** How many variants need new stock. */
const missing = (product: Product) => (product.isShown ? countStock(product).low + countStock(product).out : 0);
/** The number the list shows: of the variant with the least, or of all together when nothing is missing. */
const left = (product: Product) => (missing(product) ? Math.min(...product.variants.map(({ stock }) => stock)) : countStock(product).total);
const sorts = [
  { value: "stock", label: "Low stock first", compare: (a: Product, b: Product) => missing(b) - missing(a) || left(a) - left(b) || byName(a, b) },
  { value: "name", label: "Name", compare: byName },
  { value: "price", label: "Lowest price", compare: (a: Product, b: Product) => (a.price ?? 0) - (b.price ?? 0) || byName(a, b) },
  { value: "new", label: "Newest", compare: (a: Product, b: Product) => b.added.localeCompare(a.added) || byName(a, b) },
];

export interface ProductsProps extends SidebarFrame {
  /** Leave it out while you load. They are read once, when they are there. */
  products?: Product[];
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  /** Saves, deletes and uploads. Throw an error when one fails. */
  server: ProductServer;
}

/** What a shop sells: the list with the stock of every variant, and one product open beside it. */
export function Products({ products, loading, onRetry, server, ...frame }: ProductsProps) {
  return (
    <SidebarLayout {...frame}>
      {/* The menu of the layout is a bar on top when there is little room. */}
      <div className="[--top:3.5rem] @4xl:[--top:0rem]">
        <div className="@container/products">
          {loading ? (
            <Loading />
          ) : onRetry ? (
            <div className="grid min-h-[70dvh] place-items-center">
              <EmptyState kind="error" as="h1" title="The products did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
            </div>
          ) : !products ? (
            <Loading />
          ) : (
            <Shelf first={products} server={server} />
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}

function Shelf({ first, server }: { first: Product[]; server: ProductServer }) {
  const { products, drafts, saving, edit, save, discard, restore, changeMany, remove, bringBack } = useProducts(first, server);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("stock");
  const [view, setView] = useState<"list" | "grid">("list");
  const [limit, setLimit] = useState(pageSize);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [tabStop, setTabStop] = useState<string>();
  /** Nothing chosen yet: with room for two panes, the first product is open. */
  const [chosen, setChosen] = useState<string | null>();
  const anchor = useRef<string>(undefined);
  const page = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLElement>(null);
  const goTo = useRef<string>(undefined);
  /** How far down the list was, for the way back on phones. */
  const place = useRef(0);

  const { test } = filters.find(({ id }) => id === filter) ?? filters[0];
  const { compare } = sorts.find(({ value }) => value === sort) ?? sorts[0];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products.filter((product) => {
    const text = [product.name, ...product.options.flatMap(({ values }) => values)].join(" ").toLowerCase();
    return test(product) && words.every((word) => text.includes(word));
  });
  const sorted = found.toSorted(compare);
  // The order is from what is saved, so a row does not jump away while people type.
  const shown = sorted.slice(0, limit).map((product) => drafts[product.id] ?? product);
  // Only what people can see in the list, so nothing changes behind their back.
  const selected = sorted.filter(({ id }) => picked.has(id));

  const [start] = useState(() => first.toSorted(sorts[0].compare)[0]?.id);
  const open = chosen === undefined ? start : (chosen ?? undefined);
  const saved = products.find(({ id }) => id === open);
  const product = open === undefined ? undefined : (drafts[open] ?? saved);
  const isChosen = typeof chosen === "string" && product !== undefined;
  const unsaved = Object.keys(drafts);
  const newDraft = Object.values(drafts).find(({ id }) => products.every((one) => one.id !== id));

  // What had the focus may be gone or hidden after a change. This is where the keyboard goes on.
  useEffect(() => {
    if (!goTo.current) return;
    const target = goTo.current.split("|").flatMap((one) => page.current?.querySelector<HTMLElement>(one) ?? []);
    goTo.current = undefined;
    target.find((element) => element.offsetParent)?.focus({ preventScroll: Boolean(place.current) });
  });

  const hasDrafts = unsaved.length > 0;
  useEffect(() => {
    if (!hasDrafts) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [hasDrafts]);

  const rowOf = (id?: string) => `[data-product="${id}"] [data-open]`;
  const isEmpty = (draft: Product) => !draft.name.trim() && !draft.about && !draft.photos.length && draft.price === null && !draft.options.length;

  function show(id: string) {
    // A new product that nobody wrote in goes away again.
    if (newDraft && newDraft.id !== id && isEmpty(newDraft)) discard(newDraft.id);
    const isSplit = Boolean(pane.current?.offsetWidth) || matchMedia("(min-width: 64rem)").matches;
    // With both panes in view, the focus stays in the list.
    if (!isSplit) goTo.current = "[data-title]";
    if (!isChosen) place.current = window.scrollY;
    setChosen(id);
    pane.current?.scrollTo({ top: 0 });
    if (!isSplit) requestAnimationFrame(() => window.scrollTo({ top: 0 }));
  }

  function close() {
    if (newDraft && isEmpty(newDraft)) discard(newDraft.id);
    goTo.current = `${rowOf(open)}|[data-new]`;
    setChosen(null);
    const top = place.current;
    requestAnimationFrame(() => {
      if (top) window.scrollTo({ top });
      place.current = 0;
    });
  }

  function startNew() {
    const id = newDraft?.id ?? `new-${Date.now()}`;
    if (!newDraft) {
      restore({ id, name: "", about: "", photos: [], price: null, options: [], variants: fitVariants([], []), lowAt: 5, isShown: true, added: today() });
    }
    show(id);
    goTo.current = "[data-name]";
  }

  function discardDraft(draft: Product) {
    const isNew = !saved;
    discard(draft.id);
    if (isNew) close();
    else goTo.current = "[data-title]";
    toast(isNew ? "New product discarded" : "Changes discarded", {
      action: {
        label: "Undo",
        onClick: () => {
          restore(draft);
          if (isNew) setChosen(draft.id);
        },
      },
    });
  }

  function copy(from: Product) {
    const id = `new-${Date.now()}`;
    // Hidden, so the shop never shows the same thing twice.
    save({ ...from, id, name: `${nameOf(from)} copy`, isShown: false, added: today() });
    show(id);
    goTo.current = "[data-title]";
    toast("Copy made. It is hidden from the shop.", { action: { label: "Undo", onClick: () => deleteNow([id], false) } });
  }

  function deleteNow(ids: string[], canUndo = true) {
    const gone = products.flatMap((one, at) => (ids.includes(one.id) ? [{ product: one, at, draft: drafts[one.id] }] : []));
    const from = shown.findIndex(({ id }) => ids.includes(id));
    const next = shown.find(({ id }, at) => at > from && !ids.includes(id)) ?? shown.findLast(({ id }) => !ids.includes(id));
    goTo.current = `${rowOf(next?.id)}|[data-new]`;
    remove(ids);
    setPicked(new Set());
    if (open !== undefined && ids.includes(open)) setChosen(null);
    if (!canUndo) return;
    toast(gone.length === 1 ? `“${nameOf(gone[0].product)}” deleted` : `${gone.length} products deleted`, {
      action: { label: "Undo", onClick: () => bringBack(gone) },
    });
  }

  /** Changes the selected products. Undo only puts back what this changed, not what people did later. */
  function changeSelected(change: (product: Product) => Partial<Product>, undo: (before: Product, now: Product) => Partial<Product>, done: string) {
    const before = new Map(selected.map((one) => [one.id, one]));
    const ids = [...before.keys()];
    changeMany(ids, change);
    toast(done, {
      action: {
        label: "Undo",
        onClick: () =>
          changeMany(ids, (now) => {
            const old = before.get(now.id);
            return old ? undo(old, now) : {};
          }),
      },
    });
  }

  function select(id: string, isOn: boolean, withShift: boolean) {
    const [a, b] = [shown.findIndex((one) => one.id === (anchor.current ?? id)), shown.findIndex((one) => one.id === id)].toSorted((x, y) => x - y);
    const ids = withShift && a >= 0 ? shown.slice(a, b + 1).map((one) => one.id) : [id];
    anchor.current = id;
    setPicked((all) => new Set(isOn ? [...all, ...ids] : [...all].filter((one) => !ids.includes(one))));
  }

  function selectNone() {
    goTo.current = `[data-product="${tabStop}"] [role=checkbox]|${rowOf(shown[0]?.id)}`;
    setPicked(new Set());
  }

  const many = (count: number) => (count === 1 ? "1 product" : `${count} products`);
  const options = filters.map(({ id, label, test: fits }) => ({ value: id, label, count: products.filter(fits).length }));

  let body: ReactNode;
  if (!products.length) {
    body = <EmptyState as="h2" title="No products yet" description="Add the first thing you sell. It goes into the shop when you save it." action={<Button onClick={startNew}>New product</Button>} className="py-24" />;
  } else if (!shown.length) {
    body = (
      <EmptyState
        kind="no-results"
        as="h2"
        title="Nothing found"
        description={query ? `No product here has “${query.trim()}” in its name or options.` : "No product is like this right now."}
        action={
          <Button
            variant="secondary"
            onClick={() => {
              setQuery("");
              setFilter("all");
              goTo.current = "[data-search] input";
            }}
          >
            Show all products
          </Button>
        }
        className="py-20"
      />
    );
  } else {
    body = (
      <ProductsList products={shown} view={view} selected={picked} onSelect={select} open={product?.id} onOpen={show} unsaved={unsaved} tabStop={tabStop} onTabStop={setTabStop} />
    );
  }

  return (
    <div ref={page} className={cn("@3xl/products:grid", product && "@3xl/products:grid-cols-[minmax(0,1fr)_24rem] @min-[54rem]/products:grid-cols-[minmax(0,1fr)_26rem]")}>
      <section
        aria-label="All products"
        className={cn("@container/list min-w-0 pb-16", isChosen && "@max-3xl/products:hidden")}
        onKeyDown={(event) => {
          if (event.key === "Escape" && selected.length && event.currentTarget.contains(event.target as Node) && !event.defaultPrevented) selectNone();
        }}
      >
        <div className="flex items-center justify-between gap-3 px-4 pt-4 @2xl/list:px-6 @2xl/list:pt-6">
          <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
          <Button data-new onClick={startNew}>
            {newDraft && newDraft.id !== chosen ? "Finish new product" : "New product"}
          </Button>
        </div>
        {products.length > 0 && (
          <>
            <div className="mt-4 flex flex-wrap items-center gap-2 px-4 @2xl/list:px-6">
              <div data-search className="min-w-0 flex-1 @max-md/list:basis-full">
                <SearchField aria-label="Search products" placeholder="Search" value={query} onValueChange={setQuery} />
              </div>
              <Select items={sorts} value={sort} onValueChange={(value) => value && setSort(value)}>
                <SelectTrigger aria-label="Order" className="w-40 shrink-0 @max-md/list:flex-1">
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
              <SegmentedControl
                aria-label="View"
                iconOnly
                options={[
                  { value: "list", label: "List", icon: <Icon path="M4 6h16M4 12h16M4 18h16" /> },
                  { value: "grid", label: "Grid", icon: <Icon path="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" /> },
                ]}
                value={view}
                onValueChange={setView}
              />
            </div>
            <div className="sticky top-(--top) z-20 mt-1 bg-background px-4 py-2.5 @2xl/list:px-6">
              {selected.length > 0 ? (
                <ProductsBulk
                  products={selected}
                  all={sorted.length}
                  onSelectAll={() => setPicked(new Set(sorted.map(({ id }) => id)))}
                  onPrice={(change) =>
                    changeSelected(
                      (one) => withPrice(one, change),
                      (old, now) => ({ price: old.price, variants: now.variants.map((variant) => ({ ...variant, price: old.variants.find(({ values }) => values.join() === variant.values.join())?.price })) }),
                      `New price for ${many(selected.length)}`,
                    )
                  }
                  onShow={(isShown) => changeSelected(() => ({ isShown }), (old) => ({ isShown: old.isShown }), `${many(selected.length)} ${isShown ? "in the shop" : "hidden from the shop"}`)}
                  onDelete={() => deleteNow(selected.map(({ id }) => id))}
                  onClear={selectNone}
                />
              ) : (
                <ChipGroup aria-label="Filter" className="@max-md/list:-mx-4 @max-md/list:w-auto @max-md/list:**:data-[slot=chip-group]:flex-nowrap @max-md/list:**:data-[slot=chip-group]:px-4" multiple={false} options={options} value={[filter]} onValueChange={([next]) => setFilter(next ?? "all")} />
              )}
            </div>
          </>
        )}
        {body}
        {sorted.length > limit && (
          <div className="flex justify-center pt-6">
            <Button
              variant="secondary"
              onClick={() => {
                goTo.current = rowOf(sorted[limit].id);
                setLimit(limit + pageSize);
              }}
            >
              Show {Math.min(pageSize, sorted.length - limit)} more
            </Button>
          </div>
        )}
        <p role="status" className="sr-only">
          {query || filter !== "all" ? `${many(sorted.length)} found` : ""}
        </p>
      </section>
      {product && (
        <aside
          ref={pane}
          aria-label="Open product"
          className={cn(
            "@3xl/products:sticky @3xl/products:top-(--top) @3xl/products:h-[calc(100dvh-var(--top))] @3xl/products:overflow-y-auto @3xl/products:border-l @3xl/products:[scrollbar-width:thin]",
            !isChosen && "@max-3xl/products:hidden",
          )}
        >
          <ProductsEditor
            key={product.id}
            saved={saved}
            product={product}
            isSaving={saving.includes(product.id)}
            onEdit={(part) => edit(product.id, part)}
            onSave={() => {
              save(product);
              setChosen(product.id);
            }}
            onDiscard={() => discardDraft(product)}
            onCopy={() => copy(product)}
            onDelete={() => deleteNow([product.id])}
            onClose={close}
            upload={server.upload}
          />
        </aside>
      )}
    </div>
  );
}

function Loading() {
  return (
    <div className="px-4 pt-4 @2xl/products:px-6 @2xl/products:pt-6">
      <h1 className="text-xl leading-9 font-semibold tracking-tight">Products</h1>
      <p role="status" className="sr-only">
        Loading the products
      </p>
      <Skeleton className="mt-4 h-8 w-full" />
      <div className="mt-14 space-y-5">
        {[40, 28, 52, 34, 46, 30, 38].map((width) => (
          <div key={width} className="flex items-center gap-4">
            <Skeleton className="size-12" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4" style={{ width: `${width}%` }} />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-4 w-14" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
