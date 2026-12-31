import { BarChartRace } from "@/components/presets/bar-chart-race";

const months = ["Jul 2026", "Aug 2026", "Sep 2026", "Oct 2026", "Nov 2026", "Dec 2026"];
// A team that moves from its own servers to the cloud.
const costs = [
  { name: "Own servers", values: [18400, 16900, 11200, 6100, 2400, 900] },
  { name: "Cloud database", values: [2100, 3300, 5800, 8600, 10900, 11200] },
  { name: "Cloud servers", values: [700, 1900, 5600, 10800, 14700, 16300] },
  { name: "Support", values: [7200, 7200, 6400, 4900, 3800, 3600] },
];

export default function BarChartRaceMoney() {
  return <BarChartRace label="Cost of each part" data={costs} moments={months} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} className="max-w-md" />;
}
