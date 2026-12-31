"use client";

import { type KeyboardEvent, useState } from "react";
import { moneyWriter } from "@/components/presets/billing-money";
import { MoneyInput } from "@/components/presets/money-input";
import { currency, findVariant, levelOf, locale, type Product, readStock, realOptions, type Variant } from "@/components/presets/products-stock";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Table, TableBody, TableHead, TableHeader } from "@/components/presets/table";
import { cn } from "@/lib/utils";

const money = moneyWriter(locale, currency);
const count = new Intl.NumberFormat(locale).format;

export interface ProductsVariantsProps {
  product: Product;
  onChange: (part: (now: Product) => Partial<Product>) => void;
}

/** The stock and the price of every variant, in one table. The arrow keys go from cell to cell. */
export function ProductsVariants({ product, onChange }: ProductsVariantsProps) {
  const [mode, setMode] = useState<"stock" | "price">("stock");
  const [said, setSaid] = useState("");
  const [first, second] = realOptions(product.options);
  const { variants, lowAt } = product;
  const columns = second?.values ?? [undefined];

  function change(values: string[], part: Partial<Variant>) {
    onChange((now) => ({ variants: now.variants.map((variant) => (variant.values.join("\n") === values.join("\n") ? { ...variant, ...part } : variant)) }));
  }

  function cell(values: string[]) {
    const variant = findVariant(variants, values);
    if (!variant) return null;
    const name = values.join(" ") || "Stock";
    if (mode === "price" && first) {
      return (
        <MoneyInput
          aria-label={`${name}, price`}
          currency={currency}
          locale={locale}
          value={variant.price ?? null}
          // Empty means the price of the product.
          placeholder={money(product.price ?? 0).replace(/[^\d.,]/g, "")}
          onValueChange={(price) => change(values, { price: price ?? undefined })}
          className="min-w-22 [&_[role=group]]:h-10 [&_[role=group]]:px-2"
        />
      );
    }
    return (
      <StockCell
        label={first ? name : "In stock"}
        stock={variant.stock}
        level={levelOf(variant.stock, lowAt)}
        onStock={(stock) => {
          setSaid(`${name}: ${stock}`);
          change(values, { stock });
        }}
      />
    );
  }

  return (
    <div>
      <div className="mb-3 flex min-h-9 items-center justify-between gap-3">
        <h3 className="text-base font-semibold">Stock</h3>
        {first && (
          <SegmentedControl
            aria-label="Show in the table"
            options={[
              { value: "stock", label: "Stock" },
              { value: "price", label: "Price" },
            ]}
            value={mode}
            onValueChange={setMode}
          />
        )}
      </div>
      {first ? (
        <div className="overflow-hidden rounded-lg border [&_input]:scroll-ml-32" onKeyDownCapture={moveBetweenCells}>
          <Table label={mode === "stock" ? "Stock of every variant" : "Price of every variant"}>
            {second && (
              <TableHeader>
                <tr>
                  <TableHead className="sticky left-0 z-10 h-8 bg-background first:pl-3">
                    <span className="sr-only">{first.name}</span>
                  </TableHead>
                  {second.values.map((value) => (
                    <TableHead key={value} className="h-8 px-2 text-center text-xs last:pr-2">
                      {value}
                    </TableHead>
                  ))}
                </tr>
              </TableHeader>
            )}
            <TableBody>
              {first.values.map((value) => (
                <tr key={value} className="divide-x">
                  <th scope="row" className="sticky left-0 z-10 max-w-28 truncate bg-background px-3 text-left font-normal">
                    {value}
                  </th>
                  {columns.map((column) => (
                    <td key={column ?? ""} className="p-0">
                      {cell(column === undefined ? [value] : [value, column])}
                    </td>
                  ))}
                </tr>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="w-28 overflow-hidden rounded-md border">{cell([])}</div>
      )}
      <p className="mt-2 text-xs text-pretty text-muted-foreground">
        {mode === "price" && first ? "Leave it empty for the price of the product." : "Type 12 to set it, or +12 when a delivery comes in."}
      </p>
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
  );
}

interface StockCellProps {
  label: string;
  stock: number;
  level: "out" | "low" | "enough";
  onStock: (stock: number) => void;
}

function StockCell({ label, stock, level, onStock }: StockCellProps) {
  /** What people type, and the number from before they started. */
  const [typed, setTyped] = useState<{ text: string; from: number }>();
  const text = typed?.text;
  const next = typed && readStock(typed.text, typed.from);
  // While people type +12, the result shows right away.
  const isSum = typed !== undefined && /^[+\-−]\d/.test(typed.text.trim());

  function type(text: string) {
    const from = typed?.from ?? stock;
    setTyped({ text, from });
    onStock(readStock(text, from) ?? from);
  }

  return (
    <span className="relative block h-10 min-w-12">
      <input
        aria-label={label}
        aria-description={level === "out" ? "Sold out" : level === "low" ? "Low" : undefined}
        inputMode="text"
        autoComplete="off"
        value={text ?? count(stock)}
        onChange={(event) => type(event.target.value)}
        onMouseDown={(event) => {
          // Safari drops the selection when the mouse goes up, so the first press only gives the focus.
          if (document.activeElement === event.currentTarget) return;
          event.preventDefault();
          event.currentTarget.focus();
        }}
        onFocus={(event) => event.target.select()}
        onBlur={() => setTyped(undefined)}
        onKeyDown={(event) => {
          if (event.key === "Enter") setTyped(undefined);
          if (event.key === "Escape" && typed) {
            // Gives back the old number.
            event.stopPropagation();
            onStock(typed.from);
            setTyped(undefined);
            const input = event.currentTarget;
            requestAnimationFrame(() => input.select());
          }
        }}
        className={cn(
          "absolute inset-0 size-full bg-transparent text-center text-base tabular-nums outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2 sm:text-sm",
          isSum && "pb-3.5",
          level === "low" && text === undefined && "bg-orange-soft font-semibold text-orange-ink",
          level === "out" && text === undefined && "bg-red-soft font-semibold text-red-ink shadow-[inset_0_0_0_1.5px_var(--destructive)]",
        )}
      />
      {isSum && next !== undefined && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-xs leading-4 text-muted-foreground tabular-nums">
          {count(next)}
        </span>
      )}
    </span>
  );
}

function moveBetweenCells(event: KeyboardEvent<HTMLElement>) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  const cell = input.closest("td");
  const row = cell?.parentElement;
  if (!cell || !row) return;
  const { selectionStart, selectionEnd, value } = input;
  const isAll = selectionStart === 0 && selectionEnd === value.length;
  let next: Element | null | undefined;
  if (event.key === "ArrowUp") next = row.previousElementSibling?.children[cell.cellIndex];
  else if (event.key === "ArrowDown" || event.key === "Enter") next = row.nextElementSibling?.children[cell.cellIndex];
  // Left and right first move in the text, and leave the cell at its end.
  else if (event.key === "ArrowLeft" && (isAll || selectionEnd === 0)) next = cell.previousElementSibling;
  else if (event.key === "ArrowRight" && (isAll || selectionStart === value.length)) next = cell.nextElementSibling;
  // The last Enter goes on to the cell itself, which then keeps the number.
  if (next === undefined && !event.key.startsWith("Arrow")) return;
  if (next === undefined && (event.key === "ArrowLeft" || event.key === "ArrowRight")) return;
  // This runs before the field, since the up and down arrows would change a price.
  event.preventDefault();
  event.stopPropagation();
  next?.querySelector("input")?.focus();
}
