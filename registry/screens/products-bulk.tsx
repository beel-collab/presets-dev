"use client";

import { useState } from "react";
import { moneyWriter } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { MoneyInput } from "@/components/presets/money-input";
import { NumberField } from "@/components/presets/number-field";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";
import { nameOf } from "@/components/presets/products-list";
import { changePrice, currency, locale, type PriceChange, type Product } from "@/components/presets/products-stock";
import { SegmentedControl } from "@/components/presets/segmented-control";

const money = moneyWriter(locale, currency);

export interface ProductsBulkProps {
  products: Product[];
  /** How many there are to select. */
  all: number;
  onSelectAll: () => void;
  onPrice: (change: PriceChange) => void;
  onShow: (isShown: boolean) => void;
  onDelete: () => void;
  onClear: () => void;
}

/** What people can do with the products they selected. */
export function ProductsBulk({ products, all, onSelectAll, onPrice, onShow, onDelete, onClear }: ProductsBulkProps) {
  const [isOpen, setIsOpen] = useState(false);
  const canShow = products.some(({ isShown }) => !isShown);
  const canHide = products.some(({ isShown }) => isShown);

  return (
    <div role="toolbar" aria-label="Selected products" className="flex h-8 items-center gap-2">
      <Button variant="ghost" size="icon" className="-ml-2 size-8" aria-label="Select none" onClick={onClear}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </Button>
      <p role="status" className="mr-1 text-sm font-medium whitespace-nowrap tabular-nums">
        {products.length} selected
      </p>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger render={<Button variant="secondary" size="sm" />}>Change price</PopoverTrigger>
        <PopoverContent align="start" className="w-80">
          <PriceForm
            products={products}
            onSubmit={(change) => {
              setIsOpen(false);
              onPrice(change);
            }}
          />
        </PopoverContent>
      </Popover>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="secondary" size="sm" />}>More</DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem disabled={!canShow} onClick={() => onShow(true)}>
            Show in the shop
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!canHide} onClick={() => onShow(false)}>
            Hide from the shop
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={onDelete}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {products.length < all && (
        <Button
          variant="ghost"
          size="sm"
          className="px-2 @max-md/list:hidden"
          onClick={(event) => {
            onSelectAll();
            // This button goes away.
            event.currentTarget.parentElement?.querySelector("button")?.focus();
          }}
        >
          Select all {all}
        </Button>
      )}
    </div>
  );
}

function PriceForm({ products, onSubmit }: { products: Product[]; onSubmit: (change: PriceChange) => void }) {
  const [way, setWay] = useState<"lower" | "raise">("lower");
  const [type, setType] = useState<PriceChange["type"]>("percent");
  const [percent, setPercent] = useState<number | null>(10);
  const [amount, setAmount] = useState<number | null>(null);
  const size = (type === "percent" ? percent : amount) ?? 0;
  const change: PriceChange = { type, by: way === "lower" ? -size : size };
  const examples = products.filter(({ price }) => price !== null).slice(0, 3);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (size > 0) onSubmit(change);
      }}
    >
      <PopoverTitle>Change price</PopoverTitle>
      <div className="grid grid-cols-2 gap-2">
        <SegmentedControl
          aria-label="Direction"
          className="w-full"
          options={[
            { value: "lower", label: "Lower" },
            { value: "raise", label: "Raise" },
          ]}
          value={way}
          onValueChange={setWay}
        />
        <SegmentedControl
          aria-label="Kind"
          className="w-full"
          options={[
            { value: "percent", label: "In %" },
            { value: "amount", label: `In ${currency}` },
          ]}
          value={type}
          onValueChange={setType}
        />
      </div>
      {type === "percent" ? (
        <NumberField aria-label="Percent" min={0} max={way === "lower" ? 100 : 1000} step="any" locale={locale} format={{ maximumFractionDigits: 2 }} value={percent} onValueChange={setPercent} />
      ) : (
        <MoneyInput aria-label="Amount" currency={currency} locale={locale} value={amount} onValueChange={setAmount} />
      )}
      <ul className="space-y-1.5 border-t pt-3 text-xs">
        {examples.map((product) => (
          <li key={product.id} className="flex items-baseline gap-2 tabular-nums">
            <span className="mr-auto min-w-0 truncate">{nameOf(product)}</span>
            <span className="text-muted-foreground line-through">{money(product.price ?? 0)}</span>
            <span className="font-medium">{money(changePrice(product.price ?? 0, change))}</span>
          </li>
        ))}
        {products.length > examples.length && <li className="text-muted-foreground">and {products.length - examples.length} more</li>}
      </ul>
      <Button type="submit" disabled={size <= 0} focusableWhenDisabled>
        {products.length === 1 ? "Change 1 price" : `Change ${products.length} prices`}
      </Button>
    </form>
  );
}
