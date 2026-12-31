import { cn } from "@/lib/utils";

export interface ComparedModel {
  name: string;
  /** A little more, shown with the name, such as how long it took and what it cost. */
  detail?: string;
}

export type Pick = "a" | "b" | "equal" | "neither";

/** One question people answered before. It counts in the score. */
export interface ComparedRound {
  models: [ComparedModel, ComparedModel];
  pick: Pick;
}

/** How often each model was the better one. */
export function ModelScore({ rounds, now = [] }: { rounds: ComparedRound[]; /** The models of the last question. */ now?: string[] }) {
  const score = new Map<string, { wins: number; count: number }>();
  for (const { models, pick } of rounds) {
    models.forEach(({ name }, side) => {
      const { wins, count } = score.get(name) ?? { wins: 0, count: 0 };
      score.set(name, { wins: wins + (pick === (side === 0 ? "a" : "b") ? 1 : 0), count: count + 1 });
    });
  }
  // By name, so the rows stay in their place while the numbers change.
  const rows = [...score].sort(([one], [two]) => one.localeCompare(two));
  return (
    <section aria-labelledby="model-score">
      <h3 id="model-score" className="text-sm font-semibold">
        Your picks so far
      </h3>
      <ul className="mt-2 text-sm">
        {rows.map(([name, { wins, count }]) => (
          <li key={name} className="grid min-h-9 grid-cols-[minmax(0,8rem)_minmax(0,1fr)_auto] items-center gap-4">
            <span className={cn("truncate", !now.includes(name) && "text-muted-foreground")}>{name}</span>
            <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-secondary">
              <span
                className={cn(
                  "block h-full origin-left rounded-full transition-[scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none rtl:origin-right",
                  now.includes(name) ? "bg-chart-1" : "bg-chart-1/40",
                )}
                style={{ scale: `${wins / count} 1` }}
              />
            </span>
            <span className="text-muted-foreground tabular-nums">
              better in {wins} of {count}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
