import { getTicks } from "@/components/presets/chart-math";
import { LineMark, seriesLine, useTween } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface RetentionChartProps {
  /** The month that is compared. */
  name: string;
  /** One share for each column of the table below, from 0 to 1. */
  line: (number | null)[];
  others: (number | null)[];
  /** The column people point at. */
  age: number;
  /** The lowest share in the table. The scale starts just below it, so it stays the same for every month. */
  lowest: number;
  write: (share: number) => string;
}

/** The line of one month over the line of all other months together. Its points stand exactly above the columns of the table, which has the same numbers for screen readers. */
export function RetentionChart({ name, line, others, age, lowest, write }: RetentionChartProps) {
  const ticks = getTicks(Math.min(lowest, 0.9) * 100, 100, 3).map((tick) => tick / 100);
  const target: Record<string, number> = {};
  line.forEach((share, at) => share !== null && (target[`line ${at}`] = share));
  others.forEach((share, at) => share !== null && (target[`others ${at}`] = share));
  const now = useTween(target);

  const x = (at: number) => ((at + 0.5) / line.length) * 100;
  const y = (share: number) => 100 - ((share - ticks[0]) / (1 - ticks[0])) * 100;
  const points = (kind: string) => line.flatMap((_, at) => (now[`${kind} ${at}`] === undefined ? [] : [[x(at), y(now[`${kind} ${at}`])]]));
  const [own, usual] = [points("line"), points("others")];
  const join = (list: number[][]) => list.map((pair) => pair.join()).join(" ");
  const marks = [
    { name, index: 0 },
    ...(others.slice(1).some((share) => share !== null) ? [{ name: "Other months", index: 2 }] : []),
  ];

  return (
    <div aria-hidden="true" className="relative h-48 pt-9 pr-(--rest) pb-2 pl-(--names) text-xs">
      <p className="absolute top-0 right-1 flex gap-4 text-muted-foreground">
        {marks.map((mark) => (
          <span key={mark.index} className="flex items-center gap-2">
            <LineMark index={mark.index} />
            {mark.name}
          </span>
        ))}
      </p>
      <div className="relative size-full">
        {ticks.map((tick) => (
          <span key={tick} className="absolute inset-x-0 h-px bg-border" style={{ top: `${y(tick)}%` }}>
            <span className="absolute right-full mr-2 -translate-y-1/2 text-muted-foreground tabular-nums">{write(tick)}</span>
          </span>
        ))}
        <span className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${x(age)}%` }} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* The space between the two lines is the difference. */}
          <polygon points={join([...own, ...usual.slice(0, own.length).toReversed()])} className="fill-chart-1/12" />
          <polyline points={join(usual)} strokeWidth="2" strokeDasharray={seriesLine(2).dash} vectorEffect="non-scaling-stroke" className={seriesLine(2).tone} />
          <polyline points={join(own)} strokeWidth="2.5" vectorEffect="non-scaling-stroke" className={seriesLine(0).tone} />
        </svg>
        {[own[age], usual[age]].map(
          (dot, index) =>
            dot && (
              <span
                key={index}
                className={cn("absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-card", index === 0 ? "z-1 bg-chart-1" : "bg-chart-3")}
                style={{ left: `${dot[0]}%`, top: `${dot[1]}%` }}
              />
            ),
        )}
      </div>
    </div>
  );
}
