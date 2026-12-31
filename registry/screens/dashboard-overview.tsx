import type { ReactNode } from "react";
import { Card, CardTitle } from "@/components/presets/card";
import { LineChart } from "@/components/presets/line-chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/presets/tabs";
import { cn } from "@/lib/utils";

/** One number at the top, for this period and the one before. */
export interface DashboardStat {
  label: string;
  value: number;
  before: number;
  /** How to write it, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  /** Shows a fall as good, for numbers such as errors or people who left. */
  lessIsBetter?: boolean;
}

/** The numbers of one tab. */
export interface DashboardRange {
  /** Such as "Week", "Month" or "Year". */
  name: string;
  stats: DashboardStat[];
  /** The points on the line, such as days, and the money of each one. */
  labels: string[];
  revenue: number[];
  previous: number[];
  /** How often each model ran. */
  models: { label: string; value: number; icon?: ReactNode }[];
}

export interface DashboardOverviewProps {
  ranges: DashboardRange[];
}

const dollars = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const count = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format;
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 }).format;
const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0);

function Stat({ stat: { label, value, before, format, lessIsBetter = false }, period }: { stat: DashboardStat; period: string }) {
  const change = before === 0 ? 0 : (value - before) / before;
  const isGood = change > 0 !== lessIsBetter;
  return (
    <div className="bg-card p-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl leading-8 font-semibold tracking-tight tabular-nums">{new Intl.NumberFormat("en-US", format).format(value)}</dd>
      <dd className="mt-1 text-xs text-muted-foreground">
        <span className={cn("font-medium tabular-nums", change !== 0 && (isGood ? "text-success" : "text-destructive"))}>
          {change > 0 && "+"}
          {percent(change)}
        </span>{" "}
        {period}
      </dd>
    </div>
  );
}

export function DashboardOverview({ ranges }: DashboardOverviewProps) {
  return (
    <Tabs defaultValue={(ranges.find(({ name }) => name === "Month") ?? ranges[0])?.name} className="gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
        <TabsList aria-label="Time">
          {ranges.map(({ name }) => (
            <TabsTrigger key={name} value={name}>
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {ranges.map(({ name, stats, labels, revenue, previous, models }) => {
        const word = name.toLowerCase();
        const total = sum(models.map(({ value }) => value));
        const share = (value: number) => (total === 0 ? 0 : value / total);
        return (
          <TabsContent key={name} value={name} className="@container space-y-4">
            <Card className="gap-0 overflow-hidden p-0">
              {/* The lines between the numbers are the gaps, with the border color behind them. */}
              <dl className="grid grid-cols-2 gap-px bg-border @4xl:grid-cols-4">
                {stats.map((stat) => (
                  <Stat key={stat.label} stat={stat} period={`vs last ${word}`} />
                ))}
              </dl>
            </Card>
            <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_19rem]">
              <Card className="min-w-0 gap-4 p-4">
                <CardTitle as="h2" className="text-sm">
                  Revenue
                </CardTitle>
                <LineChart
                  label={`Revenue this ${word}`}
                  data={labels.map((label, index) => ({ label, value: revenue[index], previous: previous[index] }))}
                  names={{ value: `This ${word}`, previous: `Last ${word}` }}
                  format={dollars}
                  // The two lines matter here, so the area below them is only a hint.
                  className="h-64 flex-auto [&_polygon]:opacity-30"
                />
              </Card>
              <Card className="min-w-0 gap-4 p-4">
                <CardTitle as="h2" className="text-sm">
                  Agent runs by model
                </CardTitle>
                <ul className="flex flex-1 flex-col justify-between gap-4">
                  {models.map(({ label, value, icon }) => (
                    <li key={label}>
                      <p className="flex items-center gap-2.5 tabular-nums">
                        {icon && <span aria-hidden="true" className="[&_svg]:size-4">{icon}</span>}
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        <span className="font-medium">{count(value)}</span>
                        <span className="w-9 text-end text-xs text-muted-foreground">{Math.round(share(value) * 100)}%</span>
                      </p>
                      <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-secondary">
                        <span className="block h-full rounded-full bg-chart-1" style={{ width: `${share(value) * 100}%` }} />
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
