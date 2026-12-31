import { BeeswarmChart } from "@/components/presets/beeswarm-chart";
import { queries } from "./sample";

const slow = { label: "Yearly report", value: 4200, group: "Read", named: true };

export default function BeeswarmChartWide() {
  return <BeeswarmChart label="Time of each database query" data={[...queries, slow]} names={{ value: "Time, each step ten times longer" }} format={{ style: "unit", unit: "millisecond" }} log apart className="max-w-2xl" />;
}
