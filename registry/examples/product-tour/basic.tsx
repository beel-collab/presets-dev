"use client";

import { useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { ProductTour, type TourStep } from "@/components/presets/product-tour";
import { SearchField } from "@/components/presets/search-field";
import { pages } from "@/registry/examples/product-tour/sample";

const steps: TourStep[] = [
  { target: "[data-tour=pages]", title: "All your pages", text: "Each row is one page, with the person who changed it last." },
  { target: "[data-tour=state]", title: "Live or not", text: "This changes by itself when somebody publishes the page.", side: "bottom" },
  { target: "[data-tour=search]", title: "Find a page", text: "Search for a name, an address or a word on the page. Old versions are in here too." },
  { target: "[data-tour=new]", title: "Add a page", text: "Start with a template or an empty page. It takes about a minute." },
];

export default function ProductTourBasic() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-transparent bg-card shadow-(--shadow-box)">
      <div className="flex flex-wrap items-center gap-3 border-b px-4 py-4">
        <h3 className="me-auto text-lg font-semibold">Pages</h3>
        <div data-tour="search" className="w-56 rounded-md max-sm:order-last max-sm:w-full">
          <SearchField aria-label="Search pages" placeholder="Search pages" />
        </div>
        <Button data-tour="new">New page</Button>
      </div>
      <ul data-tour="pages" className="my-3 rounded-xl px-4">
        {pages.map(({ name, editor, edited, visits, state, tint, src, alt }, index) => (
          <li key={name} className="flex items-center gap-4 border-b py-4 text-sm first:pt-2 last:border-b-0 last:pb-2 max-sm:items-start">
            <img src={src} alt={alt} width={96} height={72} className="h-18 w-24 shrink-0 rounded-lg bg-muted object-cover max-sm:h-14 max-sm:w-16" />
            <div className="grid min-w-0 flex-1 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-x-4">
              <p className="truncate text-base font-medium">{name}</p>
              <p className="truncate sm:col-start-1">{editor}</p>
              <p className="truncate text-muted-foreground sm:col-start-1">
                {edited}
                {visits && <span className="max-sm:hidden">, {visits}</span>}
              </p>
              <Badge variant={tint} data-tour={index === 0 ? "state" : undefined} className="justify-self-start max-sm:mt-1.5 sm:col-start-2 sm:row-span-3 sm:row-start-1">
                {state}
              </Badge>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4 text-sm">
        <p className="text-muted-foreground">{step ? "You can go on where you stopped." : "New here? It takes less than a minute."}</p>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          {step ? "Continue the tour" : "Show me around"}
        </Button>
      </div>
      <ProductTour steps={steps} open={open} onOpenChange={setOpen} onStepChange={setStep} onFinish={() => setStep(0)} />
    </div>
  );
}
