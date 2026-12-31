"use client";

import { useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { type BillingPeriod, BillingToggle } from "@/components/presets/billing-toggle";
import { Button } from "@/components/presets/button";

const people = 8;
const price = { monthly: 30, yearly: 24 };
const months = { monthly: 1, yearly: 12 };
const saved = (price.monthly - price.yearly) * 12 * people;

export default function BillingToggleCheckout() {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");

  return (
    <div className="w-full max-w-sm rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-5">
      <h3 className="text-lg font-semibold">Team plan</h3>
      <BillingToggle value={period} onValueChange={setPeriod} saving={`Save $${saved}`} className="mt-4 w-full" />
      <p className="mt-5 text-sm text-muted-foreground tabular-nums">
        {people} people, ${price[period]} each a month
      </p>
      <div className="mt-3 flex items-baseline justify-between gap-4 border-t pt-3">
        <span className="font-medium">{period === "yearly" ? "Today, for one year" : "Today, for one month"}</span>
        <AnimatedCounter
          value={price[period] * months[period] * people}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          className="text-2xl font-semibold"
        />
      </div>
      <Button className="mt-5 w-full">Continue to payment</Button>
    </div>
  );
}
