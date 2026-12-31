import { ScatterChart } from "@/components/presets/scatter-chart";

const dollars = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const agents = [
  { label: "Code review", x: 412, y: 1.42, size: 585 },
  { label: "Support", x: 655, y: 0.98, size: 642 },
  { label: "Bug triage", x: 1180, y: 0.54, size: 637 },
  { label: "Migrations", x: 238, y: 1.89, size: 450 },
  { label: "Summaries", x: 890, y: 0.61, size: 543 },
  { label: "Docs", x: 520, y: 0.77, size: 400 },
  { label: "Releases", x: 165, y: 1.16, size: 191 },
  { label: "Tests", x: 760, y: 1.28, size: 973 },
];

export default function ScatterChartSizes() {
  return (
    <ScatterChart
      label="Runs, cost of a run and cost of a day for each agent"
      data={agents.map((agent) => ({ ...agent, named: true }))}
      names={{ x: "Runs a day", y: "Cost of a run", size: "Cost a day" }}
      format={{ y: { style: "currency", currency: "USD", trailingZeroDisplay: "stripIfInteger" }, size: dollars }}
      className="h-88 max-w-2xl"
    />
  );
}
