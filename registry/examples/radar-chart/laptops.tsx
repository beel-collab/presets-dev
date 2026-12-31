import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { RadarChart } from "@/components/presets/radar-chart";

const scores = [
  { label: "Speed", values: [92, 68] },
  { label: "Battery", values: [58, 94] },
  { label: "Screen", values: [88, 76] },
  { label: "Keyboard", values: [71, 85] },
  { label: "Portable", values: [42, 90] },
  { label: "Sound", values: [79, 55] },
];

export default function RadarChartLaptops() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Which laptop is better at what</CardTitle>
        <CardDescription>Test results, in points out of 100.</CardDescription>
      </CardHeader>
      <CardContent>
        <RadarChart label="Test results of two laptops" data={scores} series={["Studio 16", "Travel 13"]} max={100} />
      </CardContent>
    </Card>
  );
}
