import { BarChart } from "@/components/presets/bar-chart";

const reasons = [
  { label: "A test failed", value: 412 },
  { label: "The build took too long", value: 287 },
  { label: "A package was missing", value: 194 },
  { label: "A secret was not set", value: 121 },
  { label: "Somebody stopped it", value: 76 },
  { label: "Other", value: 23 },
];

export default function BarChartHorizontal() {
  return <BarChart label="Why deployments fail" data={reasons} horizontal className="max-w-2xl" />;
}
