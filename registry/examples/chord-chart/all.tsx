import { ChordChart } from "@/components/presets/chord-chart";

const reviews = [
  { from: "Payments", to: "Platform", value: 38 },
  { from: "Platform", to: "Payments", value: 12 },
  { from: "Payments", to: "Mobile", value: 9 },
  { from: "Mobile", to: "Platform", value: 27 },
  { from: "Platform", to: "Mobile", value: 21 },
  { from: "Mobile", to: "Search", value: 6 },
  { from: "Search", to: "Platform", value: 33 },
  { from: "Search", to: "Payments", value: 4 },
];

export default function ChordChartAll() {
  return <ChordChart label="Code reviews between teams in November" links={reviews} defaultFocus="Platform" names={{ group: "Team", out: "Asked", in: "Was asked" }} className="max-w-2xl" />;
}
