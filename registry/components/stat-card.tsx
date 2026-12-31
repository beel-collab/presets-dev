import type { ComponentProps, ReactNode } from "react";
import { Card } from "@/components/presets/card";
import { cn } from "@/lib/utils";

export interface StatCardProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the number is, such as "Revenue". */
  label: string;
  /** The number, already written the way people should read it, such as "$48,200". */
  value: ReactNode;
  /** How much it changed, in percent. 12.4 shows an arrow up and 12.4%. */
  change?: number;
  /** Shows a fall in green and a rise in red, for numbers such as refunds or errors. */
  lessIsBetter?: boolean;
  /** What the change is measured against. */
  period?: string;
  /** The last few values, oldest first. Draws a small line. */
  trend?: number[];
}

/** The line for the last values. It is only a picture, so the number has to be enough without it. */
function Trend({ values }: { values: number[] }) {
  const low = Math.min(...values);
  const range = Math.max(...values) - low || 1;
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${30 - ((value - low) / range) * 28 - 1}`);
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-10 w-24 shrink-0 overflow-visible text-chart-1" fill="none" aria-hidden="true">
      <polyline points={points.join(" ")} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A computed change can have many decimals, such as 8.333333. */
const writeChange = (change: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: change < 0.1 ? 2 : 1 }).format(change);

export function StatCard({ label, value, change, lessIsBetter = false, period, trend, className, ...props }: StatCardProps) {
  const direction = change ? (change > 0 ? "Up" : "Down") : undefined;
  const good = (direction === "Up") !== lessIsBetter;
  return (
    <Card data-slot="stat-card" className={cn("gap-3 p-4", className)} {...props}>
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="flex items-end justify-between gap-4">
        <p className="text-3xl leading-none font-semibold tracking-tight">{value}</p>
        {trend && trend.length > 1 && <Trend values={trend} />}
      </div>
      {change !== undefined && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          {direction ? (
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums", good ? "bg-green-soft text-green-ink" : "bg-red-soft text-red-ink")}>
              <svg viewBox="0 0 24 24" className={cn("size-3", direction === "Down" && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
              <span className="sr-only">{direction}</span>
              {writeChange(Math.abs(change))}%
            </span>
          ) : (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">No change</span>
          )}
          {period && <span className="text-muted-foreground">{period}</span>}
        </p>
      )}
    </Card>
  );
}
