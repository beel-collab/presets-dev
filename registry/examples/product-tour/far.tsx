"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ProductTour, type TourStep } from "@/components/presets/product-tour";
import { Switch } from "@/components/presets/switch";

const settings = [
  { id: "previews", name: "Preview links", text: "One for every pull request." },
  { id: "branch", name: "Protect main", text: "Nobody can push to it directly." },
  { id: "sleep", name: "Sleep at night", text: "Test servers stop at 8 PM." },
  { id: "rollback", name: "Go back by itself", text: "When errors go up after a release." },
  { id: "reviews", name: "Ask for a review", text: "Before every release." },
  { id: "report", name: "Weekly report", text: "Every Monday, by email." },
  { id: "freeze", name: "Days without releases", text: "Nothing goes live on these days." },
];

const steps: TourStep[] = [
  { target: "[data-setting=previews]", title: "Everybody sees it first", text: "Each pull request gets its own link, before anything is live." },
  // Not on the page for this person. The tour goes on without it.
  { target: "[data-setting=billing]", title: "Set a limit", text: "Only for people who manage the bill." },
  { target: "[data-setting=reviews]", title: "Reviews come by themselves", text: "Turn this on once, and every release asks one person to look at it." },
  { target: "[data-setting=freeze]", title: "Keep some days free", text: "For holidays, or for a big launch." },
];

export default function ProductTourFar() {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full max-w-md">
      <ul className="h-64 divide-y overflow-y-auto rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-4 text-sm">
        {settings.map(({ id, name, text }) => (
          <li key={id} data-setting={id} className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p id={`tour-${id}`} className="font-medium">
                {name}
              </p>
              <p className="text-muted-foreground">{text}</p>
            </div>
            <Switch aria-labelledby={`tour-${id}`} defaultChecked={id === "previews" || id === "branch"} />
          </li>
        ))}
      </ul>
      <Button variant="secondary" className="mt-4" onClick={() => setOpen(true)}>
        What can I set here?
      </Button>
      <ProductTour steps={steps} open={open} onOpenChange={setOpen} dim={false} />
    </div>
  );
}
