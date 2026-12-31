import { SmallCharts } from "@/components/presets/small-charts";
import type { SmallSeries } from "@/components/presets/small-charts-math";

// Sample content: how long twelve services take to answer, for each day of a month.
const services = ["Sign-in", "Projects", "Builds", "Logs", "Billing", "Members", "Webhooks", "Search", "Files", "Domains", "Agents", "Emails"];
const days = Array.from({ length: 30 }, (_, day) => new Date(Date.UTC(2026, 10, 24 + day)).toISOString().slice(0, 10));
const series: SmallSeries[] = services.map((name, service) => ({
  name,
  values: days.map((_, day) => {
    // Nobody measured here for two days.
    if (name === "Agents" && (day === 11 || day === 12)) return null;
    const usual = 140 + 32 * Math.sin(service * 2.4) + 11 * Math.sin(day * 1.3 + service) + 8 * Math.sin(day * 2.9 + service * 3);
    // Search gets slower every day, and Billing had one bad day.
    const extra = name === "Search" ? Math.max(day - 16, 0) * 15 : name === "Billing" && day === 8 ? 170 : 0;
    return Math.round(usual + extra);
  }),
}));
const format = { style: "unit", unit: "millisecond", maximumFractionDigits: 0 } as const;
// What people do not notice.
const normal: [number, number] = [50, 250];

export default function SmallChartsBasic() {
  return <SmallCharts title="Response times" days={days} series={series} normal={normal} format={format} />;
}
