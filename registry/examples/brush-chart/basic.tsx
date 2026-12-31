import { BrushChart } from "@/components/presets/brush-chart";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { people } from "./sample";

export default function BrushChartBasic() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-balance">Most people from the August launch stayed</CardTitle>
        <CardDescription>Active people, day by day</CardDescription>
      </CardHeader>
      <BrushChart label="Active people by day" data={people} show={160} className="h-94" />
    </Card>
  );
}
