import { Avatar } from "@/components/presets/avatar";
import { VoteButton } from "@/components/presets/feature-voting";
import { type Idea, isDecided, isFound, type Status } from "@/components/presets/feedback-board-find";
import { useFold } from "@/components/presets/use-fold";
import { cn } from "@/lib/utils";

export const statuses: Record<Status, { label: string; look: string; icon: string }> = {
  open: { label: "Open", look: "bg-secondary text-muted-foreground", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18" },
  planned: { label: "Planned", look: "bg-yellow-soft text-yellow-ink", icon: "M8 3v4M16 3v4M4 10h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2" },
  started: { label: "In progress", look: "bg-blue-soft text-blue-ink", icon: "M12 3a9 9 0 1 0 9 9M12 7v5l3.5 2M15.5 3.7l.01 0M19 6.5l.01 0" },
  done: { label: "Done", look: "bg-green-soft text-green-ink", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8.5 12.3l2.4 2.4 4.6-5" },
  declined: { label: "Not planned", look: "bg-secondary text-muted-foreground", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8.5 12h7" },
};

export function StatusIcon({ status, className }: { status: Status; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={statuses[status].icon} />
    </svg>
  );
}

const day = (date: string) => new Date(`${date.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export interface IdeaRowProps {
  idea: Idea;
  /** Who answers, such as "Presets". */
  team: string;
  open: boolean;
  /** Just posted. It lights up once. */
  fresh: boolean;
  /** The vote was not saved. */
  failed: boolean;
  /** The words people typed, to mark them in the title. */
  search: string[];
  onOpenChange: (open: boolean) => void;
  onVote: () => void;
}

/** The title opens the rest in place. The vote is its own button beside it. */
export function IdeaRow({ idea, team, open, fresh, failed, search, onOpenChange, onVote }: IdeaRowProps) {
  const { id, title, text, author, date, votes, voted, status, answer, since } = idea;
  const { ref, present } = useFold(open);
  const { label, look } = statuses[status];
  const by = author === "You" ? "Your idea" : author;
  return (
    <div className={cn("relative flex gap-3.5 rounded-2xl p-3 transition-colors duration-200 @lg:gap-4 @lg:p-4", open ? "bg-muted" : "has-[[data-idea]:hover]:bg-accent/60", fresh && "duration-2000 ease-in starting:bg-blue-soft motion-reduce:transition-none")}>
      {isDecided(idea) ? (
        <p className="flex h-15 w-14 shrink-0 flex-col items-center justify-center text-sm font-semibold text-muted-foreground tabular-nums">
          {votes.toLocaleString("en-US")}
          <span className="text-xs font-normal">{votes === 1 ? "vote" : "votes"}</span>
        </p>
      ) : (
        <VoteButton data-vote={id} feature={title} votes={votes} voted={voted} onClick={onVote} />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex min-h-15 flex-col justify-center gap-1">
          <div className="flex flex-wrap items-start gap-x-4 gap-y-1.5">
            <span className="min-w-0 basis-full @lg:flex-1 @lg:basis-0">
              <button
                type="button"
                data-idea={id}
                aria-expanded={open}
                onClick={() => onOpenChange(!open)}
                className="cursor-pointer rounded-sm text-left font-semibold wrap-anywhere outline-none after:absolute after:inset-0 after:rounded-2xl after:outline-ring focus-visible:after:outline-2"
              >
                {search.length === 0
                  ? title
                  : title.split(/(\s+)/).map((word, index) =>
                      isFound(word, search) ? (
                        <mark key={index} className="rounded-sm bg-yellow-soft px-0.5 text-yellow-ink">
                          {word}
                        </mark>
                      ) : (
                        word
                      ),
                    )}
              </button>
            </span>
            {/* At the end of every row, so people can compare them from top to bottom. */}
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs leading-5 font-medium whitespace-nowrap", look)}>
              <StatusIcon status={status} className="size-3" />
              {label}
            </span>
          </div>
          {/* Open, it stands above the button that covers the row, so people can select the text. */}
          {text && <p className={cn("text-sm wrap-anywhere", open ? "relative max-w-prose leading-6 text-pretty whitespace-pre-line" : "line-clamp-3 text-pretty @lg:line-clamp-1")}>{text}</p>}
          <p className="text-sm text-muted-foreground wrap-anywhere">
            {by},{" "}
            <span className="whitespace-nowrap">
              {day(date)}
              {answer && !open && <span className="@max-lg:hidden"> · Answered</span>}
            </span>
          </p>
          {failed && (
            <p role="alert" className="text-sm text-destructive">
              That vote was not saved. Try again.
            </p>
          )}
        </div>
        {present && (
          <div ref={ref}>
            <div className="relative flex flex-col gap-4 pt-3 pb-1 text-sm">
              {!text && !answer && <p>No more details.</p>}
              {since && <Track since={since} />}
              {answer && (
                <div className="rounded-xl bg-card p-4 @max-lg:-ml-17.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={answer.by} size="sm" aria-hidden="true" />
                    <p className="min-w-0">
                      <span className="font-semibold">{answer.by}</span> <span className="text-muted-foreground">for {team}, <span className="whitespace-nowrap">{day(answer.date)}</span></span>
                    </p>
                  </div>
                  <p className="mt-2.5 max-w-prose leading-6 text-pretty">{answer.text}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const stages = ["planned", "started", "done"] as const;

/** How far it is, with the day of each stage. */
function Track({ since }: { since: NonNullable<Idea["since"]> }) {
  return (
    <ol className="grid max-w-md grid-cols-3 gap-1.5 @max-lg:-ml-17.5">
      {stages.map((stage) => (
        <li key={stage} className={cn("text-xs", !since[stage] && "text-muted-foreground")}>
          <span aria-hidden="true" className={cn("mb-2 block h-1.5 rounded-full", since[stage] ? [statuses[stage].look, "bg-current/70"] : "bg-secondary")} />
          <span className="block font-medium">{statuses[stage].label}</span>
          <span className="block text-muted-foreground">{since[stage] ? day(since[stage]) : "Not yet"}</span>
        </li>
      ))}
    </ol>
  );
}
