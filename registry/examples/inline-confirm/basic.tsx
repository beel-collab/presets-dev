"use client";

import type { ReactNode } from "react";
import { InlineConfirm } from "@/components/presets/inline-confirm";

// Stands in for your server.
const wait = () => new Promise((done) => setTimeout(done, 800));

export default function InlineConfirmBasic() {
  return (
    <section className="w-full max-w-2xl rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <h3 className="px-4 pt-4 pb-3 font-semibold">Your shop</h3>
      <Row title="Take a break" text="Your page stays, orders stop.">
        <InlineConfirm tone="default" question="Stop orders now?" confirm="Stop" cancel="Not now" done="Orders stopped" onConfirm={wait}>
          Stop orders
        </InlineConfirm>
      </Row>
      <Row title="Close for good" text="Your page and 214 orders are deleted.">
        <InlineConfirm defaultOpen question="Delete the shop?" confirm="Delete" cancel="Keep it" done="Shop deleted" onConfirm={wait}>
          Delete shop
        </InlineConfirm>
      </Row>
    </section>
  );
}

function Row({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex min-h-18 flex-wrap items-center justify-between gap-3 border-t px-4 py-3.5 text-sm">
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}
