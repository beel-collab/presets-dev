import { RidgelineChart } from "@/components/presets/ridgeline-chart";
import { teams } from "./sample";

export default function RidgelineChartGroups() {
  return <RidgelineChart label="Waiting time by topic in November" data={teams} range={[0, 120]} format={{ style: "unit", unit: "minute", maximumFractionDigits: 0 }} className="max-w-xl" />;
}
