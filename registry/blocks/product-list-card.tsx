"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useState } from "react";
import { Badge } from "@/components/presets/badge";
import { isColorSoldOut, isSoldOut, salePercent, type ShopProduct } from "@/components/presets/product-page-shop";
import { cn } from "@/lib/utils";

export interface ProductCardProps {
  product: ShopProduct;
  /** The color that fits the filters. */
  color: string;
  hrefOf: (product: ShopProduct, color: string) => string;
  money: (amount: number) => string;
  locale: string;
}

export function ProductCard({ product, color: fitting, hrefOf, money, locale }: ProductCardProps) {
  // A dot people pressed counts until the filters ask for another color.
  const [picked, setPicked] = useState({ color: fitting, instead: fitting });
  const colorId = picked.instead === fitting ? picked.color : fitting;
  const color = product.colors.find(({ id }) => id === colorId) ?? product.colors[0];
  const [first, second] = color.photos;
  const percent = salePercent(product);
  const isGone = isSoldOut(product);

  return (
    <article className="group/card relative flex h-full flex-col text-sm">
      <div className="relative aspect-4/5 overflow-hidden rounded-xl bg-muted">
        <img key={first?.src} src={first?.preview ?? first?.src} alt="" draggable={false} loading="lazy" className={cn("size-full object-cover transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0", isGone && "opacity-55")} />
        {second && !isGone && (
          <img
            src={second.preview ?? second.src}
            alt=""
            draggable={false}
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 motion-reduce:transition-none [@media(hover:none)]:hidden"
          />
        )}
        {(isGone || percent > 0) && (
          <Badge variant={isGone ? "default" : "orange"} className="absolute top-2.5 left-2.5">
            {isGone ? "Sold out" : `${percent}% off`}
          </Badge>
        )}
      </div>

      {/* On a phone the rating stands beside the price, so the name has the whole width. */}
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-0.5">
        <h2 className="col-span-2 min-w-0 font-medium text-pretty wrap-anywhere @2xl:col-span-1">
          {/* The link covers the whole card. The dots stay above it. */}
          <a
            data-product-link=""
            href={hrefOf(product, color.id)}
            className="underline-offset-4 outline-ring group-hover/card:underline after:absolute after:inset-0 after:rounded-xl after:outline-ring focus-visible:outline-hidden focus-visible:after:outline-2 focus-visible:after:outline-offset-4"
          >
            {product.name}
          </a>
        </h2>
        {product.reviews > 0 && (
          <p className="col-start-2 row-start-2 flex items-center gap-1 text-muted-foreground tabular-nums @2xl:row-start-1">
            <svg viewBox="0 0 24 24" className="size-3.5 text-warning" fill="currentColor" aria-hidden="true">
              <path d="M12 2.6l2.9 6 6.6.8-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.8z" />
            </svg>
            <span className="sr-only">Rated </span>
            {new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(product.rating)}
            <span className="sr-only"> out of 5</span>
          </p>
        )}
        <p className="col-start-1 row-start-2 flex flex-wrap gap-x-2 tabular-nums">
          <span className={cn(isGone && "text-muted-foreground")}>
            {percent > 0 && <span className="sr-only">Now </span>}
            {money(product.price)}
          </span>
          {percent > 0 && (
            <s className="text-muted-foreground">
              <span className="sr-only">Before </span>
              {money(product.was ?? 0)}
            </s>
          )}
        </p>
      </div>

      {product.colors.length > 1 && (
        // At the end, so names and prices stay on one line with the products beside it.
        <RadioGroup
          aria-label={`Color of ${product.name}`}
          value={color.id}
          onValueChange={(next) => setPicked({ color: next, instead: fitting })}
          className="relative z-10 mt-2 -ml-1 flex w-fit flex-wrap"
        >
          {product.colors.map(({ id, name, dot }) => (
            <Radio.Root
              key={id}
              value={id}
              title={name}
              aria-label={isColorSoldOut(product, id) ? `${name}, sold out` : name}
              className="group grid size-6 cursor-pointer place-items-center rounded-full outline-ring focus-visible:outline-2 focus-visible:-outline-offset-1 pointer-coarse:size-8"
            >
              <span className="grid size-5 place-items-center rounded-full border-[1.5px] border-transparent transition-colors group-hover:border-input group-data-checked:border-primary motion-reduce:transition-none">
                <span className="size-3.5 rounded-full border border-foreground/20" style={{ background: dot }} />
              </span>
            </Radio.Root>
          ))}
        </RadioGroup>
      )}
    </article>
  );
}
