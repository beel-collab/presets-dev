"use client";

import { useState } from "react";
import { QuantityStepper } from "@/components/presets/quantity-stepper";
import { photos } from "@/registry/examples/product-page/photos";

const items = [
  { id: "clock", name: "Oak wall clock", detail: "30 cm, no ticking", price: 6900, photo: photos.clock, alt: "A round clock of light wood on a wall in the sun" },
  { id: "lamp", name: "Egg lamp", detail: "Black, with a warm bulb", price: 12900, photo: photos.eggLamp, alt: "A lamp with a glowing egg of glass on a black foot" },
  { id: "chair", name: "Spindle chair", detail: "Honey, only 3 left", price: 21800, left: 3, photo: photos.spindleChair, alt: "A honey yellow wooden chair in a green room" },
];
const write = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export default function QuantityStepperOrder() {
  const [counts, setCounts] = useState<Record<string, number>>({ clock: 2 });
  const total = items.reduce((sum, { id, price }) => sum + price * (counts[id] ?? 0), 0);
  const count = Object.values(counts).reduce((sum, one) => sum + one, 0);

  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 text-sm">
      <ul className="grid gap-5 sm:gap-4">
        {items.map(({ id, name, detail, price, left, photo, alt }) => (
          <li key={id} className="flex items-center gap-4">
            <img src={photo(144, 144)} alt={alt} width={72} height={72} className="size-18 shrink-0 rounded-lg bg-muted object-cover" />
            {/* On a phone the buttons stand next to the price. */}
            <div className="grid min-w-0 flex-1 grid-cols-[1fr_auto] items-center gap-x-3 max-sm:gap-y-2 *:data-[slot=quantity-stepper]:col-start-2 max-sm:*:data-[slot=quantity-stepper]:row-start-2 sm:*:data-[slot=quantity-stepper]:row-span-2 sm:*:data-[slot=quantity-stepper]:row-start-1">
              <div className="max-sm:col-span-2">
                <p className="text-base leading-snug font-semibold">{name}</p>
                <p className="text-sm text-muted-foreground">{detail}</p>
              </div>
              <p className="text-sm sm:mt-1 font-medium tabular-nums">{write(price)}</p>
              <QuantityStepper aria-label={name} value={counts[id] ?? 0} onValueChange={(count) => setCounts((now) => ({ ...now, [id]: count }))} max={left} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5 flex justify-between border-t pt-4 text-sm font-semibold">
        <span>
          Total <span className="font-normal text-muted-foreground tabular-nums">{count === 1 ? "1 item" : `${count} items`}</span>
        </span>
        <span className="tabular-nums">{write(total)}</span>
      </p>
    </div>
  );
}
