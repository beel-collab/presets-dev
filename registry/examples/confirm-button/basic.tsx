"use client";

import { useState } from "react";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { cn } from "@/lib/utils";

const files = [
  { name: "Security review.pdf", size: "2.4 MB", type: "PDF", tint: "bg-red-soft text-red-ink" },
  { name: "Usage 2026.xlsx", size: "310 KB", type: "XLS", tint: "bg-green-soft text-green-ink" },
  { name: "Pictures of the old dashboard before the redesign.zip", size: "48 MB", type: "ZIP", tint: "bg-yellow-soft text-yellow-ink" },
];

const ends = [
  { value: "works", label: "It works" },
  { value: "fails", label: "It fails" },
];

export default function ConfirmButtonBasic() {
  const [end, setEnd] = useState("works");
  const [deleted, setDeleted] = useState<string[]>([]);

  // Replace with a request to your server. Throw an error when it did not work.
  async function request() {
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (end === "fails") throw new Error("No connection");
  }

  return (
    <div className="grid w-full max-w-md justify-items-center gap-5">
      <ul className="w-full divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
        {files.map(({ name, size, type, tint }) => (
          <li key={name} className="flex items-center gap-x-4 py-2.5 pr-2.5 pl-3">
            <span aria-hidden="true" className={cn("-mr-1 grid size-9 shrink-0 place-items-center rounded-sm text-[0.625rem] font-semibold", tint)}>
              {type}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn("block text-balance wrap-anywhere", deleted.includes(name) && "text-muted-foreground line-through")}>{name}</span>
              <span className="block text-muted-foreground tabular-nums">{size}</span>
            </span>
            {/* On a phone the name makes room for the two answers, so people can read what they delete. */}
            <div className="flex justify-end max-sm:has-[[data-slot=confirm-button]:not([data-state=idle])]:pl-20">
              <ConfirmButton
                aria-label={`Delete ${name}`}
                onConfirm={async () => {
                  await request();
                  setDeleted((now) => [...now, name]);
                }}
                onUndo={async () => {
                  await request();
                  setDeleted((now) => now.filter((other) => other !== name));
                }}
              />
            </div>
          </li>
        ))}
      </ul>
      <SegmentedControl aria-label="What happens when you delete" options={ends} value={end} onValueChange={setEnd} />
    </div>
  );
}
