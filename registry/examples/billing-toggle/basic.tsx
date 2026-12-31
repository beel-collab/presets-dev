"use client";

import { useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { type BillingPeriod, BillingToggle } from "@/components/presets/billing-toggle";

const plans = [
  { name: "Solo", text: "One person, three projects", monthly: 10, yearly: 8 },
  { name: "Team", text: "Up to 20 people", monthly: 30, yearly: 24 },
  { name: "Company", text: "Single sign-on and audit log", monthly: 80, yearly: 64 },
];
const dollars = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

export default function BillingToggleBasic() {
  const [period, setPeriod] = useState<BillingPeriod>("yearly");

  return (
    <div className="@container flex w-full max-w-3xl flex-col items-center gap-8">
      <BillingToggle value={period} onValueChange={setPeriod} saving="Save 20%" />
      <ul className="grid w-full rounded-2xl border border-transparent bg-card shadow-(--shadow-box) @max-2xl:divide-y @2xl:grid-cols-3 @2xl:divide-x">
        {plans.map((plan) => (
          <li key={plan.name} className="p-5">
            <h3 className="font-semibold">{plan.name}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{plan.text}</p>
            <p className="mt-5 flex items-baseline gap-2">
              <AnimatedCounter value={plan[period]} format={dollars} className="text-4xl font-semibold tracking-tight" />
              <span className="text-sm text-muted-foreground">per month</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground tabular-nums">
              {period === "yearly" ? `$${plan.yearly * 12} billed once a year` : "Billed every month"}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
