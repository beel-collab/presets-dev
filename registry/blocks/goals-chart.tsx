"use client";

import { LineMark, seriesLine, useTween } from "@/components/presets/chart-parts";
import { addDays, daysFrom, type Goal, judge, timeOf } from "@/components/presets/goals-math";

export interface GoalsChartProps {
  goal: Goal;
  /** The number of today. It may be one that is not saved yet. */
  value: number;
  today: string;
  write: (value: number) => string;
  writeDay: (date: string) => string;
}

/** The way of one goal: the plan as a straight line, what happened, and where it goes from here. The list beside it has the same numbers for screen readers. */
export function GoalsChart({ goal, value, today, write, writeDay }: GoalsChartProps) {
  const length = Math.max(daysFrom(goal.starts, goal.ends), 1);
  const now = timeOf(goal, today) * length;
  const { finish } = judge(goal, value, today);
  const arrives = finish ? daysFrom(goal.starts, finish) : now;
  const past = goal.updates.filter(({ date }) => date >= goal.starts && daysFrom(goal.starts, date) <= now);
  const values = [goal.from, goal.to, value, ...past.map((update) => update.value)];
  const shown = useTween({
    value,
    // A goal that arrives late makes the chart longer, so people see it happen. A very late one runs out of the chart.
    last: Math.min(Math.max(length, arrives), length * 2),
    arrives,
    arriveAt: finish ? goal.to : value,
    low: Math.min(...values),
    high: Math.max(...values),
  });
  const x = (day: number) => (day / shown.last) * 100;
  const y = (number: number) => 100 - ((number - shown.low) / (shown.high - shown.low || 1)) * 100;
  const line = (...points: [day: number, number: number][]) => points.map(([day, number]) => `${x(day)},${y(number)}`).join(" ");
  const stroke = { strokeWidth: 2, vectorEffect: "non-scaling-stroke" } as const;

  return (
    <div aria-hidden="true" className="text-xs text-muted-foreground tabular-nums">
      <p className="flex h-8 items-center gap-4">
        <span className="flex items-center gap-2">
          <LineMark index={0} /> So far
        </span>
        <span className="flex items-center gap-2">
          <LineMark index={3} /> Plan
        </span>
        {finish && (
          <span className="flex items-center gap-2">
            {/* Round dots, larger than in the chart, so three of them still show their color. */}
            <svg className="h-0.5 w-3.5 shrink-0 overflow-visible">
              <line x1="1" x2="14" y1="1" y2="1" strokeWidth="3" strokeLinecap="round" strokeDasharray="0 5.5" className={seriesLine(4).tone} />
            </svg>{" "}
            At this pace
          </span>
        )}
      </p>
      <div className="flex gap-2 pt-3">
        <div className="grid text-right">
          {[goal.from, goal.to].map((number, index) => (
            <span key={index} className="relative flex h-0 items-center justify-end whitespace-nowrap [grid-area:1/1]" style={{ top: `${y(number)}%` }}>
              {write(number)}
            </span>
          ))}
        </div>
        <div className="relative h-36 min-w-0 flex-1">
          <span className="absolute inset-x-0 h-px bg-border" style={{ top: `${y(goal.from)}%` }} />
          <span className="absolute inset-x-0 h-px bg-foreground/40" style={{ top: `${y(goal.to)}%` }} />
          <span className="absolute inset-y-0 w-px bg-border" style={{ left: `${x(length)}%` }} />
          <div className="absolute -inset-y-2 inset-x-0 overflow-x-clip py-2">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline {...stroke} points={line([0, goal.from], [length, goal.to])} strokeDasharray={seriesLine(3).dash} className={seriesLine(3).tone} />
              {finish && <polyline {...stroke} points={line([now, shown.value], [shown.arrives, shown.arriveAt])} strokeDasharray={seriesLine(4).dash} className={seriesLine(4).tone} />}
              <polyline {...stroke} strokeWidth={2.5} points={line([0, goal.from], ...past.map((update): [number, number] => [daysFrom(goal.starts, update.date), update.value]), [now, shown.value])} className={seriesLine(0).tone} />
            </svg>
          </div>
          <span className="absolute size-2.5 -translate-1/2 rounded-full bg-chart-1 ring-2 ring-card" style={{ left: `${x(now)}%`, top: `${y(shown.value)}%` }} />
          <span className="absolute top-full mt-2 whitespace-nowrap">{writeDay(goal.starts)}</span>
          <span className="absolute top-full mt-2 -translate-x-full whitespace-nowrap" style={{ left: `${x(length)}%` }}>
            {writeDay(addDays(goal.starts, length))}
          </span>
          {/* Close to the last day the two dates would touch. The sentence below names the day too. */}
          {finish && arrives > length * 1.25 && arrives <= length * 2 && <span className="absolute top-full right-0 mt-2 whitespace-nowrap">{writeDay(finish)}</span>}
        </div>
      </div>
      <div className="h-7" />
    </div>
  );
}
