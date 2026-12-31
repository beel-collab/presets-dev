import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { SlopeChart } from "@/components/presets/slope-chart";

const sources = [
  { label: "Colleagues", before: 31, after: 34 },
  { label: "Search", before: 28, after: 22 },
  { label: "Our blog", before: 14, after: 9 },
  { label: "Newsletter", before: 12, after: 11 },
  { label: "Events", before: 9, after: 7 },
  { label: "AI assistants", before: 6, after: 17 },
];

export default function SlopeChartBasic() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>AI assistants nearly tripled</CardTitle>
        <CardDescription>How new teams found us</CardDescription>
      </CardHeader>
      <SlopeChart label="How new teams found us" data={sources} names={{ before: "2025", after: "2026" }} focus="AI assistants" format={{ style: "unit", unit: "percent" }} className="max-sm:-mx-3 max-sm:w-auto" />
    </Card>
  );
}
