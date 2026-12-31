import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { RidgelineChart } from "@/components/presets/ridgeline-chart";
import { months } from "./sample";

export default function RidgelineChartBasic() {
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle>First answers got faster in June, when the evening shift began</CardTitle>
        <CardDescription className="text-balance">How long people waited for a first answer, 2026</CardDescription>
      </CardHeader>
      <RidgelineChart label="Waiting time for a first answer by month" data={months} line={{ value: 30, label: "Goal, 30 min" }} format={{ style: "unit", unit: "minute", maximumFractionDigits: 0 }} />
    </Card>
  );
}
