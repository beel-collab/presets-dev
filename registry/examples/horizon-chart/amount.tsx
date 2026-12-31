import { HorizonChart } from "@/components/presets/horizon-chart";
import { builds, weekNames } from "./sample";

export default function HorizonChartAmount() {
  return <HorizonChart label="Build time compared with the average of last year" times={weekNames} data={builds} by="amount" step={10} format={{ style: "unit", unit: "second" }} names={{ below: "Faster", above: "Slower" }} className="max-w-2xl" />;
}
