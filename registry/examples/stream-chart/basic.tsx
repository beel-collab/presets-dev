import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { StreamChart } from "@/components/presets/stream-chart";
import { asked, kinds } from "./sample";

export default function StreamChartBasic() {
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle>Agents now bring the most questions</CardTitle>
        <CardDescription>Questions to our support team each month</CardDescription>
      </CardHeader>
      <StreamChart label="Support questions by topic" data={asked} series={kinds} className="h-88" />
    </Card>
  );
}
