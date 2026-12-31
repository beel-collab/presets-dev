"use client";

import { useRef } from "react";
import { HoldToConfirm } from "@/components/presets/hold-to-confirm";

export default function HoldToConfirmProblem() {
  const tries = useRef(0);

  async function pay() {
    await new Promise((resolve) => setTimeout(resolve, 900));
    tries.current += 1;
    if (tries.current === 1) throw new Error("The bank did not answer. No money was sent.");
  }

  return (
    <div className="w-full max-w-xs rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 text-sm">
      <dl className="space-y-2">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">To</dt>
          <dd>Jonas Weber</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Amount</dt>
          <dd className="font-medium tabular-nums">$1,850.00</dd>
        </div>
      </dl>
      <HoldToConfirm variant="default" action="Send payment" description="$1,850.00 goes to Jonas Weber today." done="Sent" onConfirm={pay} className="mt-5 w-full" />
    </div>
  );
}
