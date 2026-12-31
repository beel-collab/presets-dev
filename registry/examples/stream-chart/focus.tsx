import { StreamChart } from "@/components/presets/stream-chart";
import { asked, kinds } from "./sample";

export default function StreamChartFocus() {
  return <StreamChart label="Support questions by topic" data={asked.slice(12)} series={kinds} defaultFocus="Sign-in" className="max-w-2xl" />;
}
