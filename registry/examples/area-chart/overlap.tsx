import { AreaChart } from "@/components/presets/area-chart";

// The free plan started in April, so it has no numbers before that.
const signUps = [
  { label: "Jan", values: [140, 88, null] },
  { label: "Feb", values: [152, 97, null] },
  { label: "Mar", values: [149, 121, null] },
  { label: "Apr", values: [131, 134, 60] },
  { label: "May", values: [128, 142, 118] },
  { label: "Jun", values: [136, 158, 171] },
  { label: "Jul", values: [133, 171, 224] },
  { label: "Aug", values: [141, 169, 262] },
];

export default function AreaChartOverlap() {
  return <AreaChart label="Sign-ups by plan" data={signUps} series={["Team", "Business", "Free"]} className="max-w-2xl" />;
}
