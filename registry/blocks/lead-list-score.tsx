import type { Reason } from "@/components/presets/lead-list-state";
import { cn } from "@/lib/utils";

const tones = ["bg-chart-1", "bg-chart-1/60", "bg-chart-1/35", "bg-chart-1/20"];
const stripes = "bg-[repeating-linear-gradient(135deg,var(--muted-foreground)_0_2.5px,transparent_2.5px_5px)]";

/** The number in front of a lead. The ring only repeats what the number says. */
export function ScoreTile({ score, className }: { score: number; className?: string }) {
  return (
    <span className={cn("relative grid size-11 shrink-0 place-items-center text-sm font-semibold tabular-nums", className)}>
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90 fill-none" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
        <circle cx="22" cy="22" r="20" className="stroke-foreground/10" />
        {score > 0 && <circle cx="22" cy="22" r="20" pathLength="100" strokeDasharray={`${Math.min(score, 100)} 200`} className="stroke-chart-1 transition-[stroke-dasharray] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none" />}
      </svg>
      <span className="sr-only">Score </span>
      {score}
    </span>
  );
}

/** How the score came together: one piece for each reason, and stripes over what is taken off again. */
export function Score({ reasons, score }: { reasons: Reason[]; score: number }) {
  const plus = reasons.filter(({ points }) => points > 0);
  const minus = reasons.filter(({ points }) => points < 0);
  const sum = plus.reduce((all, { points }) => all + points, 0);
  const whole = Math.max(sum, 100);
  return (
    <div className="text-sm">
      <div aria-hidden="true" className="relative flex h-3 overflow-hidden rounded-full bg-secondary">
        {plus.map(({ text, points }, index) => (
          <span key={text} className={cn("h-full border-r-2 border-muted last-of-type:border-r-0", tones[Math.min(index, tones.length - 1)])} style={{ width: `${(points / whole) * 100}%` }} />
        ))}
        {/* It lies on the end of the bar, so people see that this part does not count. */}
        {sum > score && <span className={cn("absolute inset-y-0", stripes)} style={{ left: `${(score / whole) * 100}%`, width: `${((sum - score) / whole) * 100}%` }} />}
      </div>
      <ul className="mt-4 flex flex-col gap-2.5" aria-label={`Reasons for the score ${score}`}>
        {[...plus, ...minus].map(({ text, points }, index) => (
          <li key={text} className="flex items-start gap-2.5">
            <span aria-hidden="true" className={cn("mt-1.25 size-2.5 shrink-0 rounded-[3px]", tones[Math.min(points > 0 ? index : plus.length - 1, tones.length - 1)], points < 0 && stripes)} />
            <span className="min-w-0 flex-1 text-pretty">{text}</span>
            <span className="font-medium tabular-nums">
              {points > 0 ? "+" : "−"}
              {Math.abs(points)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
