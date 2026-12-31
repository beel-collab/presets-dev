"use client";

import { Radio } from "@base-ui/react/radio";
import type { ReactNode, Ref } from "react";
import { isColorSoldOut, leftOf, type ShopProduct } from "@/components/presets/product-page-shop";
import { RadioGroup, RadioGroupLabel } from "@/components/presets/radio-group";
import { cn } from "@/lib/utils";

// A line through what is sold out, so nobody needs to see a color to know.
const strike = "bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),var(--muted-foreground)_calc(50%-1px),var(--muted-foreground)_calc(50%+0.5px),transparent_calc(50%+0.5px))]";

export function ColorChoice({ product, value, onValueChange }: { product: ShopProduct; value: string; onValueChange: (color: string) => void }) {
  return (
    <RadioGroup value={value} onValueChange={onValueChange}>
      <div className="flex gap-1.5 text-sm leading-5">
        <RadioGroupLabel className="leading-5">Color</RadioGroupLabel>
        <span className="text-muted-foreground">{product.colors.find(({ id }) => id === value)?.name}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {product.colors.map(({ id, name, photos }) => {
          const isGone = isColorSoldOut(product, id);
          return (
            <Radio.Root
              key={id}
              value={id}
              aria-label={isGone ? `${name}, sold out` : name}
              title={name}
              className="group relative aspect-4/5 w-14 cursor-pointer rounded-md outline-ring focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span className="block size-full overflow-hidden rounded-[inherit] bg-muted">
                <img src={photos[0]?.preview ?? photos[0]?.src} alt="" draggable={false} className={cn("size-full object-cover", isGone && "opacity-50")} />
                {isGone && <span className={cn("absolute inset-0 rounded-[inherit]", strike)} />}
              </span>
              <span className="absolute -inset-0.75 rounded-[calc(var(--radius-md)+3px)] border-2 border-transparent transition-colors group-hover:border-input group-data-checked:border-primary motion-reduce:transition-none" />
            </Radio.Root>
          );
        })}
      </div>
    </RadioGroup>
  );
}

interface SizeChoiceProps {
  ref: Ref<HTMLDivElement>;
  product: ShopProduct;
  color: string;
  value?: string;
  onValueChange: (size: string) => void;
  /** Says what is missing, what is sold out, or how many are left. */
  message: string;
  isWrong: boolean;
  /** The button that opens the size guide. */
  guide: ReactNode;
}

export function SizeChoice({ ref, product, color, value, onValueChange, message, isWrong, guide }: SizeChoiceProps) {
  const notes = product.sizeNotes;
  return (
    <div ref={ref} className="scroll-mt-[calc(var(--header-height,0px)+1rem)]">
      <RadioGroup<string | null> value={value ?? null} onValueChange={(next) => next && onValueChange(next)} aria-describedby="product-size-message" aria-invalid={isWrong || undefined} aria-required="true">
        <div className="flex w-full items-center justify-between gap-4">
          <RadioGroupLabel className="leading-5">Size</RadioGroupLabel>
          {guide}
        </div>
        {/* Wide enough for the longest size, such as "Medium". */}
        <div className="grid w-full gap-2" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${Math.max(3.1, 1.4 + 0.55 * Math.max(...product.sizes.map((size) => size.length)))}rem, 1fr))` }}>
          {product.sizes.map((size) => {
            const isGone = leftOf(product, color, size) === 0;
            return (
              <Radio.Root
                key={size}
                value={size}
                disabled={isGone}
                aria-label={[size, notes?.[size], isGone && "sold out"].filter(Boolean).join(", ")}
                className={cn(
                  notes ? "h-14 content-center" : "h-11",
                  "grid cursor-pointer place-items-center rounded-md border border-input bg-background px-1 text-sm font-medium whitespace-nowrap transition-colors select-none motion-reduce:transition-none",
                  "outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 not-data-disabled:not-data-checked:hover:bg-accent data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground",
                  isGone && cn("cursor-not-allowed border-dashed font-normal text-muted-foreground line-through"),
                  isWrong && !isGone && "border-destructive",
                )}
              >
                {size}
                {notes?.[size] && <span className="text-xs font-normal opacity-75">{notes[size]}</span>}
              </Radio.Root>
            );
          })}
        </div>
      </RadioGroup>
      <p id="product-size-message" role="status" className={cn("mt-2.5 min-h-5 text-sm text-pretty", isWrong ? "text-destructive" : "text-muted-foreground")}>
        {message}
      </p>
    </div>
  );
}
