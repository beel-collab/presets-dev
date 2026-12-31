import type { momentWriter, TaskRun } from "@/components/presets/agent-schedules-when";
import { cn } from "@/lib/utils";

/** So many runs fit next to each other, also on a phone. */
const most = 24;

const looks = { done: "bg-chart-1", failed: "bg-destructive", running: "bg-chart-1/50 motion-safe:animate-pulse" };

export function writeSeconds(seconds: number, locale: string) {
  const short = seconds < 90;
  return new Intl.NumberFormat(locale, { style: "unit", unit: short ? "second" : "minute", unitDisplay: "short", maximumFractionDigits: 0 }).format(short ? seconds : seconds / 60);
}

/** One bar for each past run, the newest at the end. A long run is a high bar. The words under it say how many failed. */
export function RunBars({ runs, write, locale }: { runs: TaskRun[]; write: ReturnType<typeof momentWriter>; locale: string }) {
  if (runs.length === 0) return <span className="text-xs/5 text-muted-foreground">No runs yet</span>;
  const shown = runs.slice(0, most).reverse();
  const longest = Math.max(...shown.map(({ seconds = 0 }) => seconds), 1);
  const failed = shown.filter(({ state }) => state === "failed").length;
  return (
    <span className="block">
      <span aria-hidden="true" className="flex h-7 items-end gap-0.5 border-b">
        {shown.map(({ id, at, state, seconds }) => (
          <span
            key={id}
            title={`${write.full(Date.parse(at))}${state === "failed" ? ", failed" : ""}${seconds === undefined ? "" : `, ${writeSeconds(seconds, locale)}`}`}
            style={{ height: `${state === "running" ? 40 : 18 + (82 * (seconds ?? 0)) / longest}%` }}
            className={cn("w-1.5 origin-bottom rounded-t-[2px] transition-[height,background-color,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-y-0", looks[state])}
          />
        ))}
      </span>
      <span className="mt-1 block text-xs text-muted-foreground tabular-nums">
        {shown.length === 1 ? "1 run" : `Last ${shown.length} runs`}
        {failed > 0 && <span className="text-destructive">, {failed} failed</span>}
      </span>
    </span>
  );
}
