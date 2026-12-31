import { ChartReplay } from "@/components/presets/chart-replay";
import { moments, series } from "./sample";

export default function ChartReplayBasic() {
  return <ChartReplay title="Most used features" series={series} moments={moments} follow="Agents" unit="teams" playInView />;
}
