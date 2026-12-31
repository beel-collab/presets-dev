"use client";

import { useState } from "react";
import { CandlestickChart } from "@/components/presets/candlestick-chart";
import { Card } from "@/components/presets/card";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { cn } from "@/lib/utils";
import { prices } from "./sample";

const ranges = [
  { value: "66", label: "3M", name: "3 months" },
  { value: "131", label: "6M", name: "6 months" },
  { value: "261", label: "1Y", name: "1 year" },
  { value: String(prices.length), label: "All", name: "3 years" },
];
const money = { style: "currency", currency: "USD" } as const;
const write = new Intl.NumberFormat("en-US", money).format;

export default function CandlestickChartBasic() {
  const [range, setRange] = useState("131");
  const { close } = prices[prices.length - 1];
  const before = prices[prices.length - 2].close;
  const share = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 2, signDisplay: "always" }).format(close / before - 1);

  return (
    <Card className="w-full gap-4 max-sm:p-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h3 className="text-sm text-muted-foreground">Alder Cloud</h3>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-3 tabular-nums">
            <span className="text-3xl font-semibold tracking-tight">{write(close)}</span>
            <span className={cn("text-sm font-medium", close < before ? "text-red-ink" : "text-green-ink")}>{share} today</span>
          </p>
        </div>
        <SegmentedControl
          aria-label="Time in view"
          options={ranges.map(({ value, label, name }) => ({
            value,
            label: (
              <>
                <span aria-hidden="true">{label}</span>
                <span className="sr-only">{name}</span>
              </>
            ),
          }))}
          value={range}
          onValueChange={setRange}
          className="max-sm:w-full"
        />
      </div>
      <CandlestickChart label="Share price of Alder Cloud" data={prices} show={Number(range)} zoom average={{ count: 20, name: "Average of 20 days" }} format={money} className="h-120" />
    </Card>
  );
}
