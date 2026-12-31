import { type ServerProblem, steps } from "@/components/presets/tool-servers-types";
import { cn } from "@/lib/utils";

export interface ConnectionStepsProps {
  /** The step it works on now. */
  step?: number;
  problem?: ServerProblem;
}

/** The way to a server in three steps, and the place where it broke. */
export function ConnectionSteps({ step, problem }: ConnectionStepsProps) {
  const at = step ?? problem?.step ?? steps.length;
  return (
    <ol aria-label="Connection" className="flex">
      {steps.map((words, index) => {
        const state = index < at ? "done" : index > at ? "later" : step === undefined ? "broken" : "now";
        return (
          <li key={words} className="relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center text-xs">
            {index > 0 && (
              <span aria-hidden="true" className="absolute top-3.5 right-[calc(50%+1.25rem)] left-[calc(-50%+1.25rem)] h-0.5 overflow-hidden rounded-full bg-input">
                <span className={cn("block h-full origin-left bg-success transition-[scale] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", index > at && "scale-x-0", index === at && state === "broken" && "scale-x-50 bg-destructive")} />
              </span>
            )}
            <span
              className={cn(
                "grid size-7.5 place-items-center rounded-full transition-colors duration-300 motion-reduce:transition-none",
                state === "done" && "bg-green-soft text-green-ink",
                state === "broken" && "bg-red-soft text-red-ink",
                state === "now" && "bg-blue-soft text-blue-ink",
                state === "later" && "bg-secondary text-muted-foreground",
              )}
            >
              <svg viewBox="0 0 24 24" className={cn("size-4", state === "now" && "animate-spin motion-reduce:animate-none")} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={{ done: "M20 6 9 17l-5-5", broken: "M17 7 7 17M7 7l10 10", now: "M21 12a9 9 0 1 1-6.2-8.6", later: "M12 12h.01" }[state]} />
              </svg>
            </span>
            <span className={cn("px-1 text-balance", state === "later" ? "text-muted-foreground" : "font-medium")}>
              {words}
              <span className="sr-only">: {{ done: "yes", broken: "no", now: "trying now", later: "not yet" }[state]}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
