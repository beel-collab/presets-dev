"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ReactNode, useRef, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/presets/accordion";
import { moneyWriter } from "@/components/presets/billing-money";
import type { Part } from "@/components/presets/product-viewer-mesh";
import { ProductStage, type StageHandle, type ViewerProduct } from "@/components/presets/product-viewer-stage";
import { Skeleton } from "@/components/presets/skeleton";

export type { ViewerProduct };

const noParts: Part[] = [];

export interface ProductViewerProps {
  /** Leave it out while you load. */
  product?: ViewerProduct;
  /** The shape, for colors without photos. */
  parts?: Part[];
  defaultColor?: string;
  onColorChange?: (color: string) => void;
  /** What people do next, such as a button that puts it in the cart. */
  action?: ReactNode;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

/** One product to turn around. Give it the id of the product as key, so another product starts fresh. */
export function ProductViewer({ product, parts = noParts, defaultColor, onColorChange, action, currency = "USD", locale = "en-US", loading }: ProductViewerProps) {
  const [colorId, setColorId] = useState(defaultColor);
  const [open, setOpen] = useState<string>();
  const stage = useRef<StageHandle>(null);
  if (loading || !product) return <Loading />;

  const { name, kind, about, colors, points } = product;
  const color = colors.find(({ id }) => id === colorId) ?? colors[0];
  const price = moneyWriter(locale, currency, { trailingZeroDisplay: "stripIfInteger" })(product.price);

  function show(id?: string) {
    setOpen(id);
    stage.current?.show(points.find((point) => point.id === id));
  }

  return (
    <section data-slot="product-viewer" aria-label={name} className="@container w-full max-w-5xl text-sm">
      <div className="grid gap-x-10 gap-y-6 @3xl:grid-cols-[minmax(0,1fr)_18rem] @3xl:grid-rows-[auto_1fr]">
        <div className="@3xl:col-start-2">
          <p className="text-muted-foreground">{kind}</p>
          <h2 className="mt-1 text-3xl leading-9 font-semibold tracking-tight text-balance wrap-anywhere">{name}</h2>
          <p className="mt-3 text-base text-pretty text-muted-foreground">{about}</p>
        </div>

        <div className="grid min-w-0 @3xl:col-start-1 @3xl:row-span-2 @3xl:row-start-1">
          <ProductStage ref={stage} name={name} parts={parts} color={color} points={points} open={open} onOpen={show}>
            <RadioGroup
              aria-label="Color"
              value={color.id}
              onValueChange={(next) => {
                setColorId(next);
                onColorChange?.(next);
              }}
              className="flex min-h-12 flex-1 basis-62 flex-wrap items-center gap-1 rounded-3xl bg-background p-1 shadow-sm"
            >
              {colors.map(({ id, name, paint }) => (
                <Radio.Root key={id} value={id} aria-label={name} title={name} className="group grid size-10 pointer-coarse:size-11 cursor-pointer place-items-center rounded-full outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
                  <span className="grid size-8 place-items-center rounded-full ring-foreground ring-offset-0 transition-[box-shadow] duration-200 group-data-checked:ring-2 motion-reduce:transition-none">
                    <span style={{ background: paint.body }} className="size-6.5 rounded-full shadow-sm transition-[scale] duration-200 group-hover:scale-110 group-data-checked:scale-90 motion-reduce:transition-none" />
                  </span>
                </Radio.Root>
              ))}
              <span className="mr-4 ml-auto py-1 font-medium">{color.name}</span>
            </RadioGroup>
          </ProductStage>
        </div>

        <div className="flex min-w-0 flex-col gap-6 @3xl:col-start-2">
          <Accordion value={open ? [open] : []} onValueChange={([next]) => show(next as string | undefined)} className="border-y">
            {points.map((point, index) => (
              <AccordionItem key={point.id} value={point.id}>
                <AccordionTrigger className="gap-3 py-3.5 hover:not-data-disabled:no-underline">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-xs tabular-nums transition-colors group-hover:bg-foreground/15 group-data-panel-open:bg-primary group-data-panel-open:text-primary-foreground motion-reduce:transition-none">{index + 1}</span>
                  <span className="flex-1">{point.name}</span>
                </AccordionTrigger>
                <AccordionContent className="pr-2 pl-9">{point.text}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{price}</p>
            {action}
          </div>
        </div>
      </div>
    </section>
  );
}

function Loading() {
  return (
    <div className="@container w-full max-w-5xl">
      <p role="status" className="sr-only">
        Loading the product
      </p>
      <div aria-hidden="true" className="grid gap-x-10 gap-y-6 @3xl:grid-cols-[minmax(0,1fr)_18rem]">
        <Skeleton className="aspect-square h-auto rounded-3xl @xl:aspect-4/3" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-10" />
          {[1, 2, 3, 4].map((key) => (
            <Skeleton key={key} className="mt-2 h-6" />
          ))}
        </div>
      </div>
    </div>
  );
}
