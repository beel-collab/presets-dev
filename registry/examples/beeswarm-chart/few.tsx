import { BeeswarmChart } from "@/components/presets/beeswarm-chart";

const scores = [
  ["Reviews", 91],
  ["Bug triage", 78],
  ["Support", 84],
  ["Tests", 96],
  ["Imports", 52],
  ["Docs", 81],
  ["Search", 80],
  ["Summaries", 88],
  ["Planning", 73],
  ["Releases", 85],
  ["Billing", 82],
  ["Emails", 69],
] as const;

export default function BeeswarmChartFew() {
  return <BeeswarmChart label="Test score of each agent" data={scores.map(([label, value]) => ({ label, value, named: true }))} names={{ value: "Points" }} lines={[{ value: 60, label: "Pass" }]} className="h-52 max-w-xl" />;
}
