"use client";

import { type Metric, MetricExplorer, type MetricRow } from "@/components/presets/metric-explorer";

// Sample content: four AI agents over 24 weeks. The rows have what was counted. Averages are worked out in `of`.
const dollars = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const metrics: Metric[] = [
  { name: "Runs", of: ({ runs }) => runs, adds: true },
  { name: "Cost", of: ({ cost }) => cost, adds: true, format: dollars, lessIsBetter: true },
  { name: "Cost per run", of: ({ cost, runs }) => cost / runs, format: { ...dollars, maximumFractionDigits: 2, minimumFractionDigits: 2 }, lessIsBetter: true },
  { name: "Failed runs", of: ({ failed }) => failed, adds: true, lessIsBetter: true },
];
// week starts on Sunday. People write code on workdays, but customers ask for help every day.
const agents = [
  { group: "Code review", runs: 124, price: 0.41, growth: 0.32, week: [0.15, 1.2, 1.3, 1.25, 1.2, 0.95, 0.2] },
  { group: "Support", runs: 96, price: 0.18, growth: 0.12, week: [0.7, 1.3, 1.1, 1.05, 1, 1, 0.75] },
  { group: "Bug triage", runs: 82, price: 0.07, growth: -0.18, week: [0.4, 1.35, 1.2, 1.15, 1.1, 1, 0.45] },
  { group: "Release notes", runs: 14, price: 0.26, growth: 1.4, week: [0, 0.8, 1.1, 1.3, 1.6, 0.9, 0] },
];
const rows: MetricRow[] = agents.flatMap(({ group, runs, price, growth, week }, agent) =>
  Array.from({ length: 168 }, (_, day) => {
    // The key of the support agent ran out, so it stood still for four days. That is the dip people can find in the chart.
    const stopped = group === "Support" && day >= 155 && day < 159;
    const date = new Date(Date.UTC(2026, 6, 6 + day));
    const wave = 1 + 0.09 * Math.sin(day * 1.7 + agent * 2) + 0.07 * Math.sin(day * 0.43 + agent);
    const count = stopped ? 0 : Math.round(runs * week[date.getUTCDay()] * (1 + (growth * day) / 168) * wave);
    return {
      date: date.toISOString().slice(0, 10),
      group,
      values: {
        runs: count,
        cost: Math.round(count * price * (1 + 0.05 * Math.sin(day * 0.9 + agent * 3)) * 100) / 100,
        failed: Math.round(count * (0.03 + 0.015 * Math.sin(day * 2.3 + agent))),
      },
    };
  }),
);

export default function MetricExplorerBasic() {
  return <MetricExplorer title="Agent runs" metrics={metrics} rows={rows} groupName="agent" />;
}
