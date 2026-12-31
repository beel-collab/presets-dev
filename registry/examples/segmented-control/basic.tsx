"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/presets/segmented-control";

const plans = [
  { name: "Starter", monthly: 12, yearly: 10 },
  { name: "Team", monthly: 30, yearly: 24 },
];

export default function SegmentedControlBasic() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");

  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center justify-between gap-4 pb-4">
        <h3 className="text-lg font-semibold">Plans</h3>
        <SegmentedControl
          aria-label="Billing"
          value={billing}
          onValueChange={setBilling}
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly" },
          ]}
        />
      </div>
      <ul className="divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
        {plans.map((plan) => (
          <li key={plan.name} className="flex items-baseline justify-between gap-4 px-4 py-3.5 text-sm">
            <span className="font-medium">{plan.name}</span>
            <span className="text-muted-foreground tabular-nums">
              <span className="text-lg font-semibold text-foreground">${plan[billing]}</span> per person a month
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
