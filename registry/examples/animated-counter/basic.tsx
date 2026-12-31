"use client";

import { useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { SegmentedControl } from "@/components/presets/segmented-control";

const plans = { month: { price: 24, seats: "Billed every month" }, year: { price: 19.2, seats: "Billed $1,152 once a year" } };

export default function AnimatedCounterBasic() {
  const [billing, setBilling] = useState<keyof typeof plans>("month");
  const { price, seats } = plans[billing];

  return (
    <div className="w-full max-w-xs rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <SegmentedControl
        aria-label="Billing"
        value={billing}
        onValueChange={setBilling}
        options={[
          { value: "month", label: "Monthly" },
          { value: "year", label: "Yearly" },
        ]}
      />
      <p className="mt-6 flex items-baseline gap-2">
        <AnimatedCounter value={price * 5} format={{ style: "currency", currency: "USD" }} className="text-4xl font-semibold tracking-tight" />
        <span className="text-sm text-muted-foreground">per month</span>
      </p>
      <p className="mt-2 text-sm text-muted-foreground">For 5 people. {seats}.</p>
    </div>
  );
}
