"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { UndoToast } from "@/components/presets/undo-toast";

const receipts = [
  { id: "r1", shop: "Conference ticket", day: "Mar 12", price: "$240.00", tint: "bg-orange-soft text-orange-ink" },
  { id: "r2", shop: "Train to Berlin", day: "Mar 10", price: "$129.00", tint: "bg-blue-soft text-blue-ink" },
  { id: "r3", shop: "Lunch with Fjord Bank", day: "Mar 10", price: "$36.50", tint: "bg-green-soft text-green-ink" },
  { id: "r4", shop: "Second monitor", day: "Mar 8", price: "$289.90", tint: "bg-purple-soft text-purple-ink" },
];

export default function UndoToastBasic() {
  const [removed, setRemoved] = useState(["r2"]);
  const [last, setLast] = useState<string | null>("r2");
  const lastReceipt = receipts.find(({ id }) => id === last);

  return (
    <Card className="relative min-h-88 w-full max-w-md gap-0 px-4 pt-4 pb-20">
      <h3 className="font-semibold">Receipts for March</h3>
      <ul className="mt-2 divide-y">
        {receipts
          .filter(({ id }) => !removed.includes(id))
          .map(({ id, shop, day, price, tint }) => (
            <li key={id} className="flex h-14 items-center gap-3 text-sm max-sm:gap-2 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
              <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-lg font-semibold ${tint}`}>
                {shop[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{shop}</span>
                <span className="block text-muted-foreground">{day}</span>
              </span>
              <span className="tabular-nums">{price}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${shop}`}
                className="-me-2 text-muted-foreground max-sm:-ms-1"
                onClick={() => {
                  setRemoved([...removed, id]);
                  setLast(id);
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" />
                </svg>
              </Button>
            </li>
          ))}
      </ul>
      {/* Without "absolute" it stands at the lower edge of the screen. */}
      <UndoToast
        className="absolute"
        item={lastReceipt ? { id: lastReceipt.id, message: `${lastReceipt.shop} removed` } : null}
        onUndo={({ id }) => {
          setRemoved(removed.filter((one) => one !== id));
          setLast(null);
        }}
        onClose={() => setLast(null)}
      />
    </Card>
  );
}
