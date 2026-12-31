"use client";

import { unitOf } from "@/components/presets/billing-money";
import { Checkbox, CheckboxGroup, CheckboxGroupLabel } from "@/components/presets/checkbox";
import { ChipGroup } from "@/components/presets/chip-group";
import { allColors, allSizes, countMatches, type ListFilters, priceRange } from "@/components/presets/product-list-match";
import type { ShopProduct } from "@/components/presets/product-page-shop";
import { Slider } from "@/components/presets/slider";

export interface FiltersProps {
  products: ShopProduct[];
  filters: ListFilters;
  onChange: (filters: ListFilters) => void;
  money: (amount: number) => string;
  currency: string;
  locale: string;
}

/** The choices themselves. They stand beside the list, and in the sheet on a phone. */
export function Filters({ products, filters, onChange, money, currency, locale }: FiltersProps) {
  const unit = unitOf(currency);
  const range = priceRange(products, unit);
  const [from, to] = filters.price ?? [range.low, range.high];
  /** How many there would be with only this one of its kind. */
  const wouldFind = (one: Partial<ListFilters>) => countMatches(products, { ...filters, ...one });

  return (
    <div className="flex flex-col gap-8 text-sm">
      <div role="group" aria-label="Size" className="flex flex-col gap-3">
        <p aria-hidden="true" className="leading-none font-medium">
          Size
        </p>
        <ChipGroup
          aria-label="Size"
          options={allSizes(products).map((size) => ({ value: size, label: size, disabled: !filters.sizes.includes(size) && wouldFind({ sizes: [size] }) === 0 }))}
          value={filters.sizes}
          onValueChange={(sizes) => onChange({ ...filters, sizes })}
          className="[&_[data-slot=chip-group]]:flex-wrap"
        />
      </div>

      <CheckboxGroup value={filters.colors} onValueChange={(colors) => onChange({ ...filters, colors })} className="w-full gap-0">
        <CheckboxGroupLabel className="pb-2">Color</CheckboxGroupLabel>
        {allColors(products).map(({ name, dot }) => {
          const count = wouldFind({ colors: [name] });
          const isOff = count === 0 && !filters.colors.includes(name);
          return (
            <label key={name} className="flex min-h-8 w-full cursor-pointer items-center gap-3 rounded-sm has-data-disabled:cursor-not-allowed pointer-coarse:min-h-11">
              <Checkbox value={name} disabled={isOff} />
              <span aria-hidden="true" className="size-4 shrink-0 rounded-full border border-foreground/20" style={{ background: dot }} />
              <span className={isOff ? "text-muted-foreground" : undefined}>{name}</span>
              <span className="ml-auto text-muted-foreground tabular-nums">
                {count}
                <span className="sr-only"> {count === 1 ? "product" : "products"}</span>
              </span>
            </label>
          );
        })}
      </CheckboxGroup>

      <div role="group" aria-label="Price" className="flex flex-col gap-2">
        <p className="flex justify-between gap-4 leading-none">
          <span className="font-medium">Price</span>
          <span className="text-muted-foreground tabular-nums">
            {from === to ? money(from) : `${money(from)} to ${money(to)}`}
          </span>
        </p>
        <Slider
          value={[from / unit, to / unit]}
          min={range.low / unit}
          max={range.high / unit}
          step={range.step / unit}
          format={{ style: "currency", currency, maximumFractionDigits: 0 }}
          locale={locale}
          thumbLabels={["Lowest price", "Highest price"]}
          onValueChange={([low, high]) => onChange({ ...filters, price: low * unit <= range.low && high * unit >= range.high ? undefined : [low * unit, high * unit] })}
        />
      </div>
    </div>
  );
}
