import { type KeyboardEventHandler, useContext } from "react";
import { Avatar } from "@/components/presets/avatar";
import { endOf, type Health, healthOf, lookOf, type Milestone, missedOf, nextOf, type Project, ProjectBoardContext, writeDate, writeDistance } from "@/components/presets/project-board-state";
import { cn } from "@/lib/utils";

/** One piece for each milestone: done, missed in red, or still to come. The words beside it say the same. */
export function MilestoneBar({ milestones, isQuiet = false, className }: { milestones: Milestone[]; isQuiet?: boolean; className?: string }) {
  const { today } = useContext(ProjectBoardContext);
  return (
    <span aria-hidden="true" className={cn("flex h-1.5 gap-0.5", className)}>
      {milestones.length === 0 && <span className="flex-1 rounded-full bg-foreground/10" />}
      {milestones.map(({ id, done, due }) => (
        <span key={id} className={cn("relative min-w-0.5 flex-1 overflow-hidden rounded-full bg-foreground/10", !isQuiet && !done && due < today && "bg-destructive")}>
          <span
            className={cn(
              "absolute inset-0 origin-left scale-x-0 bg-chart-1 transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              done && "scale-x-100",
              isQuiet && "bg-chart-1/45",
            )}
          />
        </span>
      ))}
    </span>
  );
}

const shapes: Record<Health, React.ReactNode> = {
  late: <path d="M8 3v6M8 12.4v.1" strokeWidth="2" />,
  risk: <path d="M8 2 14.5 13.5h-13zM8 6.5v3M8 11.4v.1" />,
  ok: (
    <>
      <circle cx="8" cy="8" r="6" />
      <circle cx="8" cy="8" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  paused: <path d="M5.5 3.5v9M10.5 3.5v9" strokeWidth="2" />,
  done: <path d="m3 8.5 3.3 3.3L13 5" />,
};

/** Every state has its own shape, since they must not differ by color alone. */
export function HealthIcon({ health, className }: { health: Health; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-9 shrink-0 place-items-center rounded-md", lookOf(health).tint, className)}>
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {shapes[health]}
      </svg>
    </span>
  );
}

/** The columns, for the rows and for their names above. */
export const rowGrid =
  "grid grid-cols-[1.25rem_minmax(0,1fr)_4.25rem] items-center gap-x-3 px-4 @2xl:grid-cols-[1.25rem_minmax(0,1fr)_7rem_1.5rem_6.5rem_4.75rem] @2xl:px-6 @4xl:grid-cols-[1.25rem_minmax(0,1.4fr)_8.5rem_8rem_9rem_minmax(0,1fr)_6rem] @4xl:gap-x-5";

export interface ProjectRowProps {
  project: Project;
  isSelected: boolean;
  isUnsaved: boolean;
  /** Tab stops at one row. The arrow keys go to the others. */
  isTabStop: boolean;
  /** Gets whether it was opened with the keyboard. */
  onOpen: (isKey: boolean) => void;
  onFocus: () => void;
  onKeyDown: KeyboardEventHandler;
}

export function ProjectRow({ project, isSelected, isUnsaved, isTabStop, onOpen, onFocus, onKeyDown }: ProjectRowProps) {
  const { today } = useContext(ProjectBoardContext);
  const { id, name, client, lead, milestones } = project;
  const health = healthOf(project, today);
  const next = nextOf(project);
  const end = endOf(project);
  const isCalm = health === "done" || health === "paused";
  const done = milestones.filter((one) => one.done).length;
  const missed = missedOf(project, today).length;

  return (
    <li
      data-row={id}
      className={cn(
        rowGrid,
        "relative gap-y-2 border-b bg-background py-3 text-sm outline-ring transition-colors hover:bg-accent has-[button:focus-visible]:outline-2 has-[button:focus-visible]:-outline-offset-2 @2xl:h-10 @2xl:py-0",
        isSelected && "xl:bg-accent",
      )}
    >
      <HealthIcon health={health} className="size-5 bg-transparent" />
      <span className="min-w-0 @max-2xl:col-span-2 @2xl:flex @2xl:items-center @2xl:gap-2">
        <button
          type="button"
          data-open
          tabIndex={isTabStop ? 0 : -1}
          aria-current={isSelected || undefined}
          onClick={(event) => onOpen(event.detail === 0)}
          onFocus={onFocus}
          onKeyDown={onKeyDown}
          className="line-clamp-2 min-w-0 cursor-pointer text-left leading-5 font-medium outline-none after:absolute after:inset-0 @2xl:block @2xl:truncate"
        >
          {name}
        </button>
        <span className="sr-only">{lookOf(health).name}. </span>
        {isUnsaved && <span className="shrink-0 text-xs font-medium text-destructive">Not saved</span>}
      </span>
      <span className="min-w-0 truncate text-muted-foreground @max-2xl:col-start-2 @max-2xl:row-start-2 @max-2xl:-mt-2">{client}</span>
      <span className="flex min-w-0 items-center gap-2 text-muted-foreground @max-2xl:col-start-3 @max-2xl:row-start-2 @max-2xl:-mt-2 @max-2xl:justify-self-end">
        <span className="sr-only">Lead: </span>
        <Avatar name={lead} size="sm" title={lead} aria-hidden="true" className="size-6 text-[0.625rem]" />
        <span className="truncate @max-4xl:sr-only">{lead}</span>
      </span>
      <span className="flex min-w-0 items-center gap-2.5 @max-2xl:col-start-2 @max-2xl:row-start-3">
        <MilestoneBar milestones={milestones} isQuiet={isCalm} className="min-w-0 flex-1" />
        <span aria-hidden="true" className="w-6 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
          {done}/{milestones.length}
        </span>
        <span className="sr-only">{`${done} of ${milestones.length} milestones done${missed ? `, ${missed} missed` : ""}. `}</span>
      </span>
      <span className="truncate text-muted-foreground @max-4xl:sr-only">
        {health === "paused" ? "Paused" : next ? next.name : milestones.length ? "Everything done" : "No milestones yet"}
        {next && !isCalm && next.due < today && <span className="text-destructive">, {writeDistance(next.due, today)}</span>}
      </span>
      <span className="text-right text-xs whitespace-nowrap text-muted-foreground tabular-nums @max-2xl:col-start-3 @max-2xl:row-start-3 @max-2xl:text-xs">
        {end && (health === "late" ? <span className="font-medium text-destructive">{writeDistance(end, today)}</span> : <><span className="sr-only">Ends </span>{writeDate(end, today)}</>)}
      </span>
    </li>
  );
}
