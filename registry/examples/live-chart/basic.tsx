"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { LiveChart } from "@/components/presets/live-chart";
import { useServer } from "./server";

export default function LiveChartBasic() {
  const points = useServer(true);

  return (
    <Card className="w-full max-w-3xl gap-4">
      <CardHeader>
        <CardTitle>Checkout</CardTitle>
        <CardDescription>Time to answer a request</CardDescription>
      </CardHeader>
      <LiveChart label="Time to answer a checkout request" points={points} limit={{ value: 300, label: "Limit" }} format={{ style: "unit", unit: "millisecond" }} className="h-80" />
    </Card>
  );
}
