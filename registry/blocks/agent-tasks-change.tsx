import { type AgentState, StateIcon, stateNames } from "@/components/presets/agent-state";
import { Badge } from "@/components/presets/badge";
import { buttonVariants } from "@/components/presets/button-variants";
import { cn } from "@/lib/utils";

export interface TaskCheck {
  name: string;
  state: "waiting" | "running" | "done" | "failed" | "skipped";
  /** A few words, such as "148 tests" or "2 of 148 tests failed". */
  detail?: string;
  /** Where people read more, such as the log. */
  href?: string;
}

/** What a task changed in the code. */
export interface TaskChange {
  added: number;
  removed: number;
  /** How many files changed. */
  files?: number;
  /** The branch the agent works on. */
  branch?: string;
  pull?: { number: number; href: string; state: "draft" | "open" | "merged" | "closed" };
  /** What ran on it, such as the tests and the build. */
  checks?: TaskCheck[];
}

const pullLooks = {
  draft: { name: "Draft", badge: "secondary" },
  open: { name: "Open", badge: "green" },
  merged: { name: "Merged", badge: "purple" },
  closed: { name: "Closed", badge: "destructive" },
} as const;

/** All checks as one state. A failed one counts most. */
function stateOf(checks: TaskCheck[]): AgentState {
  return (["failed", "running", "waiting"] as const).find((state) => checks.some((check) => check.state === state)) ?? "done";
}

function sumUp(checks: TaskCheck[]) {
  const count = (state: TaskCheck["state"]) => checks.filter((check) => check.state === state).length;
  const [failed, running] = [count("failed"), count("running")];
  if (failed) return `${failed} of ${checks.length} checks failed`;
  if (running) return `${count("done")} of ${checks.length} checks done`;
  return count("waiting") ? "Checks start soon" : `${checks.length} ${checks.length === 1 ? "check" : "checks"} passed`;
}

/** "+128 -34", with real words for screen readers. */
function Lines({ added, removed, className }: Pick<TaskChange, "added" | "removed"> & { className?: string }) {
  return (
    <span className={cn("inline-flex gap-1.5 font-mono tabular-nums", className)}>
      <span aria-hidden="true" className="text-green-ink">+{added}</span>
      <span aria-hidden="true" className="text-red-ink">−{removed}</span>
      <span className="sr-only">
        {added} lines added, {removed} removed
      </span>
    </span>
  );
}

function PullIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-3.5 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 8.5v7M18 15.5V10a3.5 3.5 0 0 0-3.5-3.5H12M14 4l-2.5 2.5L14 9" />
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
    </svg>
  );
}

/** One short line for the row of a task. */
export function ChangeLine({ change, className }: { change: TaskChange; className?: string }) {
  const { pull, checks = [] } = change;
  return (
    <span className={cn("flex shrink-0 items-center gap-2.5 text-xs/5 text-muted-foreground", className)}>
      <Lines {...change} />
      {pull && (
        <span className="flex items-center gap-1 tabular-nums">
          <PullIcon className="size-3" />
          <span className="sr-only">{pullLooks[pull.state].name} pull request </span>#{pull.number}
        </span>
      )}
      {checks.length > 0 && (
        <span className="flex">
          <StateIcon state={stateOf(checks)} className="size-3.5" />
          <span className="sr-only">{sumUp(checks)}</span>
        </span>
      )}
    </span>
  );
}

/** The change of the open task: the pull request, how many lines, and every check. */
export function ChangeCard({ change }: { change: TaskChange }) {
  const { files, branch, pull, checks = [] } = change;
  // A failed check is what people came for.
  const order = ["failed", "running", "waiting", "done", "skipped"];
  const sorted = [...checks].sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state));
  return (
    <section aria-label="Changes" className="rounded-xl border border-transparent bg-card text-sm shadow-(--shadow-box)">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
        <div className="min-w-0 flex-1 basis-48">
          <h3 className="flex flex-wrap items-center gap-2 font-medium">
            {pull ? `Pull request #${pull.number}` : "Changes so far"}
            {pull && <Badge variant={pullLooks[pull.state].badge}>{pullLooks[pull.state].name}</Badge>}
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs/5 text-muted-foreground">
            <Lines {...change} />
            {files !== undefined && <span>{files === 1 ? "1 file" : `${files} files`}</span>}
            {branch && <span className="min-w-0 truncate font-mono text-xs">{branch}</span>}
          </p>
        </div>
        {pull && (
          <a href={pull.href} className={buttonVariants({ variant: "secondary", size: "sm" })}>
            <PullIcon />
            Review
          </a>
        )}
      </div>
      {checks.length > 0 && (
        <div className="border-t px-4 py-3">
          <p className={cn("text-xs/5 text-muted-foreground", stateOf(checks) === "failed" && "font-medium text-destructive")}>{sumUp(checks)}</p>
          <ul className="mt-1">
            {sorted.map(({ name, state, detail, href }) => (
              <li key={name} className="flex min-h-8 items-center gap-2.5">
                <StateIcon state={state} className="size-3.5" />
                <span className="shrink-0">
                  {name}
                  <span className="sr-only">, {state === "done" ? "passed" : stateNames[state]}</span>
                </span>
                {detail && <span className={cn("min-w-0 flex-1 text-end text-xs/5 text-pretty text-muted-foreground", state === "failed" && "text-destructive")}>{detail}</span>}
                {href && (
                  <a href={href} aria-label={`Log of ${name}`} className="shrink-0 rounded-sm text-xs underline decoration-foreground/30 underline-offset-4 outline-ring hover:decoration-current focus-visible:outline-2">
                    Log
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
