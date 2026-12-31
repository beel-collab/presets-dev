import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { ScatterChart } from "@/components/presets/scatter-chart";
import { articles, groups } from "./articles";

export default function ScatterChartBasic() {
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle>Two busy billing articles need a rewrite</CardTitle>
        <CardDescription>Every help article in November</CardDescription>
      </CardHeader>
      <ScatterChart
        label="Visits and helpfulness of each help article"
        data={articles}
        groups={groups}
        names={{ x: "Visits", y: "Readers it helped" }}
        lines={[{ y: 70, label: "Goal 70%" }]}
        format={{ y: { style: "unit", unit: "percent" } }}
        className="h-96"
      />
    </Card>
  );
}
