"use client";

import { useRef } from "react";
import { ActionButton } from "@/components/presets/action-button";

const lines = [
  { name: "Team plan, 90 seats", price: "$1,800.00" },
  { name: "Build minutes, 60,000 extra", price: "$600.00" },
];

export default function ActionButtonBasic() {
  const tries = useRef(0);

  // Stands in for your server.
  const wait = () => new Promise((done) => setTimeout(done, 1400));
  async function download() {
    await wait();
    tries.current += 1;
    if (tries.current === 1) throw new Error("The connection was lost. Try the download again.");
  }

  return (
    <article className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-5">
      <div className="flex items-baseline justify-between gap-4 text-lg font-semibold">
        <h3 className="tracking-tight">Invoice 1042</h3>
        <p className="tabular-nums">$2,400.00</p>
      </div>
      <p className="mt-0.5 text-sm text-muted-foreground">To Fjord Bank, due January 30</p>
      <dl className="mt-5 divide-y border-y text-sm">
        {lines.map(({ name, price }) => (
          <div key={name} className="flex justify-between gap-4 py-3">
            <dt>{name}</dt>
            <dd className="text-muted-foreground tabular-nums">{price}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap justify-end gap-2 max-sm:*:flex-1">
        <ActionButton variant="secondary" words={{ working: "Preparing", done: "Downloaded" }} onAction={download}>
          Download PDF
        </ActionButton>
        <ActionButton words={{ working: "Sending", done: "Sent" }} onAction={wait}>
          Send invoice
        </ActionButton>
      </div>
    </article>
  );
}
