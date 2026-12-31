"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { SankeyChart } from "@/components/presets/sankey-chart";

const money = [
  { from: "Subscriptions", to: "Income", value: 412000 },
  { from: "Services", to: "Income", value: 96000 },
  { from: "Partners", to: "Income", value: 38000 },
  { from: "Income", to: "Salaries", value: 268000 },
  { from: "Income", to: "Running costs", value: 121000 },
  { from: "Income", to: "Tax", value: 41000 },
  { from: "Income", to: "Saved", value: 116000 },
  { from: "Salaries", to: "Product", value: 158000 },
  { from: "Salaries", to: "Sales", value: 64000 },
  { from: "Salaries", to: "Support", value: 46000 },
  { from: "Running costs", to: "Servers", value: 72000 },
  { from: "Running costs", to: "Offices", value: 49000 },
];

export default function SankeyChartMoney() {
  const [run, setRun] = useState(1);

  return (
    <Card className="w-full">
      <div className="flex items-start justify-between gap-4">
        <CardHeader>
          <CardTitle>Where the money goes</CardTitle>
          <CardDescription>Presets, last three months</CardDescription>
        </CardHeader>
        <Button size="sm" variant="outline" className="motion-reduce:hidden" onClick={() => setRun(run + 1)}>
          Replay
        </Button>
      </div>
      <CardContent>
        <SankeyChart label="Where the money goes" links={money} format={{ style: "currency", currency: "USD", notation: "compact" }} run={run} />
      </CardContent>
    </Card>
  );
}
