import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SpendStep {
  id: string;
  /** Such as "Dec 25". Without it, it does not happen this month. */
  day?: string;
  title: string;
  text: ReactNode;
  kind: "warning" | "limit" | "start";
  /** It is over, and people were told. */
  done?: boolean;
}

const kinds = {
  // A bell, a hand that says stop, and an arrow that goes around.
  warning: { tint: "bg-yellow-soft text-yellow-ink", path: "M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20h4" },
  limit: { tint: "bg-red-soft text-red-ink", path: "M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2zM12 8v4.5M12 16h.01" },
  start: { tint: "bg-green-soft text-green-ink", path: "M20 11.5a8 8 0 1 0-1.8 5.5M20 5v6.5h-6.5" },
};

/** What happens on which day, in the order in which it happens. */
export function SpendPlan({ steps }: { steps: SpendStep[] }) {
  return (
    <ol className="flex flex-col">
      {steps.map(({ id, day, title, text, kind, done }, index) => (
        <li key={id} className="relative flex gap-3 pb-4 last:pb-0">
          {index < steps.length - 1 && <span aria-hidden="true" className="absolute top-9 bottom-1 left-4 w-px -translate-x-1/2 bg-input" />}
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", day ? kinds[kind].tint : "bg-secondary text-muted-foreground")}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={done ? "M20 6 9 17l-5-5" : kinds[kind].path} />
            </svg>
          </span>
          <div className="min-w-0 flex-1 pt-1.5">
            <p className="flex flex-wrap justify-between gap-x-3">
              <span className="font-medium wrap-anywhere tabular-nums">{title}</span>
              {day && <span className="text-muted-foreground tabular-nums">{day}</span>}
            </p>
            <p className="mt-0.5 text-pretty text-muted-foreground wrap-anywhere tabular-nums">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
