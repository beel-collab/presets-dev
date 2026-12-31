"use client";

import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { EmptyState } from "@/components/presets/empty-state";
import { Ask } from "@/components/presets/feedback-board-ask";
import { arrange, type Idea, searchFor, type View } from "@/components/presets/feedback-board-find";
import { IdeaRow, statuses } from "@/components/presets/feedback-board-row";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

/** Your server calls. Throw an error when something did not work. */
export interface FeedbackServer {
  /** Saves or takes back the vote of this person. */
  vote: (id: string, voted: boolean) => Promise<unknown>;
  /** Saves a new idea with the vote of its author, and gives it back with its id and date. */
  post: (title: string, text: string) => Promise<Idea>;
}

export interface FeedbackBoardProps {
  /** All ideas. Leave it out while you load. */
  ideas?: Idea[];
  /** The question above the field. */
  title: string;
  /** Who answers the ideas, inside a sentence. */
  team: string;
  placeholder?: string;
  /** The idea that is open at first, such as one from a link in an email. */
  defaultOpen?: string;
  loading?: boolean;
  calls: FeedbackServer;
  className?: string;
}

const stages = [undefined, "open", "planned", "started", "done"] as const;
const start: View = { sort: "top", words: "" };
const few = 8;
const none: Idea[] = [];

export function FeedbackBoard({
  ideas: given,
  title,
  team,
  placeholder = "",
  defaultOpen,
  loading,
  calls,
  className,
}: FeedbackBoardProps) {
  const first = given ?? none;
  const [loaded, setLoaded] = useState(first);
  const [ideas, setIdeas] = useState(first);
  const [view, setView] = useState(start);
  const [order, setOrder] = useState(() => arrange(first, start));
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string | undefined>(defaultOpen);
  const [fresh, setFresh] = useState<string>();
  const [failed, setFailed] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const root = useRef<HTMLElement>(null);
  const field = useRef<HTMLInputElement>(null);
  /** The last vote people gave and the last one that was saved, by idea. An idea saves one vote after the other. */
  const votes = useRef(new Map<string, { count: number; saved: boolean; line: Promise<void> }>());
  // New ideas from outside. The same ones in a new array must not undo the votes.
  if (loaded !== first && JSON.stringify(loaded) !== JSON.stringify(first)) {
    setLoaded(first);
    setIdeas(first);
    setOrder(arrange(first, view));
  }

  const search = searchFor(view.words);
  const isSearching = search.length > 0;
  const shown = order.flatMap((id) => ideas.find((idea) => idea.id === id) ?? []);
  // One more press for one or two more is not worth it.
  const cut = all || isSearching || shown.length <= few + 2 ? shown : shown.slice(0, few);
  const mine = ideas.filter(({ voted }) => voted).length;
  // An idea that was declined has its own filter, so the numbers add up. It only shows when there is one.
  const filters = ideas.some(({ status }) => status === "declined") ? [...stages, "declined" as const] : stages;
  const countOf = (status?: Idea["status"]) => (status ? ideas.filter((idea) => idea.status === status).length : ideas.length);

  function show(next: Partial<View>) {
    const changed = { ...view, ...next };
    setView(changed);
    setOrder(arrange(ideas, changed));
    setAll(false);
    setFresh(undefined);
    if (changed.words !== view.words && open) setOpen(undefined);
  }

  function setVoted(id: string, voted: boolean) {
    setIdeas((now) => now.map((idea) => (idea.id === id && Boolean(idea.voted) !== voted ? { ...idea, voted, votes: idea.votes + (voted ? 1 : -1) } : idea)));
  }

  function vote({ id, voted: before = false }: Idea) {
    const mine = votes.current.get(id) ?? { count: 0, saved: before, line: Promise.resolve() };
    votes.current.set(id, mine);
    const turn = ++mine.count;
    setFailed((all) => all.filter((one) => one !== id));
    setVoted(id, !before);
    mine.line = mine.line.then(async () => {
      // People pressed again since then, so only the last answer counts.
      if (turn !== mine.count) return;
      try {
        await calls.vote(id, !before);
        mine.saved = !before;
      } catch {
        if (turn !== mine.count) return;
        setVoted(id, mine.saved);
        setFailed((all) => [...all, id]);
      }
    });
  }

  async function post(words: string, text: string) {
    const idea = await calls.post(words, text);
    const next = [idea, ...ideas];
    const view: View = { sort: "new", words: "" };
    flushSync(() => {
      setIdeas((now) => [idea, ...now]);
      setView(view);
      setOrder([idea.id, ...arrange(next, view).filter((id) => id !== idea.id)]);
      setOpen(idea.id);
      setFresh(idea.id);
      setMessage("Your idea is posted, with your vote on it.");
    });
    const row = root.current?.querySelector<HTMLElement>(`[data-idea="${CSS.escape(idea.id)}"]`);
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "nearest" });
  }

  const heading = isSearching ? "Close to yours" : view.mine ? "Your votes" : view.status ? statuses[view.status].label : view.sort === "new" ? "All ideas, newest first" : "All ideas, most votes first";
  return (
    <section ref={root} aria-label={title} className={cn("@container w-full max-w-3xl", className)}>
      <h2 className="mb-5 text-2xl leading-8 font-semibold tracking-tight text-balance @lg:text-[2rem] @lg:leading-10">{title}</h2>
      <Ask ref={field} words={view.words} onWordsChange={(words) => show({ words, status: undefined, mine: false })} close={isSearching ? shown.length : undefined} placeholder={placeholder} onPost={post} />
      <p role="status" className="sr-only">
        {message}
      </p>

      {loading || !given ? (
        <div aria-hidden="true">
          <div className="mt-5 flex flex-wrap gap-1.5 @max-lg:flex-nowrap @max-lg:overflow-hidden">
            {["w-16", "w-20", "w-24", "w-28", "w-20"].map((width, index) => (
              <Skeleton key={index} className={cn("h-8 shrink-0 rounded-full", width)} />
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-6">
            {[56, 40, 64].map((width) => (
              <div key={width} className="flex items-center gap-4 px-4">
                <Skeleton className="h-15 w-14 rounded-xl" />
                <div className="flex flex-1 flex-col gap-2.5">
                  <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : ideas.length === 0 ? (
        <EmptyState title="No ideas yet" description="Yours can be the first. Write it in the field above." className="mt-4" />
      ) : (
        <>
          {isSearching ? (
            shown.length > 0 && <h3 className="mt-7 mb-3 font-semibold">{heading}</h3>
          ) : (
            <div className="mt-5 mb-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-3">
              <h3 className="sr-only">{heading}</h3>
              {/* On a phone the list of the system, so it fits beside the order. */}
              <span className="relative inline-flex items-center @lg:hidden">
                <select
                  aria-label="Show"
                  value={view.mine ? "mine" : (view.status ?? "all")}
                  onChange={({ target: { value } }) => show({ mine: value === "mine", status: filters.find((status) => status === value) })}
                  className="h-9 cursor-pointer appearance-none rounded-(--radius-button) bg-secondary pr-9 pl-4 text-base font-medium outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {filters.map((status) => (
                    <option key={status ?? "all"} value={status ?? "all"}>
                      {status ? statuses[status].label : "All ideas"} ({countOf(status)})
                    </option>
                  ))}
                  <option value="mine">Your votes ({mine})</option>
                </select>
                <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3.5 size-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
              <div role="group" aria-label="Show" className="flex flex-wrap gap-1 @max-lg:hidden">
                {filters.map((status) => (
                  <Filter key={status ?? "all"} on={!view.mine && view.status === status} count={countOf(status)} onClick={() => show({ status, mine: false })}>
                    {status ? statuses[status].label : "All"}
                  </Filter>
                ))}
                <Filter on={Boolean(view.mine)} count={mine} onClick={() => show({ mine: !view.mine, status: undefined })}>
                  Your votes
                </Filter>
              </div>
              <SegmentedControl
                aria-label="Order"
                options={[
                  { value: "top", label: "Top" },
                  { value: "new", label: "New" },
                ]}
                value={view.sort}
                onValueChange={(sort) => show({ sort })}
              />
            </div>
          )}

          {shown.length > 0 ? (
            <ul className="-mx-1 flex flex-col gap-1 @lg:-mx-4">
              {cut.map((idea) => (
                <li key={idea.id}>
                  <IdeaRow
                    idea={idea}
                    team={team}
                    open={open === idea.id}
                    fresh={fresh === idea.id}
                    failed={failed.includes(idea.id)}
                    search={search}
                    onOpenChange={(next) => setOpen(next ? idea.id : undefined)}
                    onVote={() => vote(idea)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            !isSearching && (
              <EmptyState
                kind="no-results"
                title={view.mine ? "You have no votes yet" : `Nothing is ${view.status ? statuses[view.status].label.toLowerCase() : "here"}`}
                description={view.mine ? "Vote for what you would use. You can take a vote back at any time." : "Look again in a while, or vote for what should be next."}
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      flushSync(() => show({ mine: false, status: undefined }));
                      root.current?.querySelector<HTMLElement>("[data-idea]")?.focus();
                    }}
                  >
                    Show all ideas
                  </Button>
                }
              />
            )
          )}
          {cut.length < shown.length && (
            <Button
              variant="secondary"
              className="mt-4 h-10 pointer-coarse:h-11 w-full rounded-xl"
              onClick={() => {
                const { id } = shown[few];
                flushSync(() => setAll(true));
                root.current?.querySelector<HTMLElement>(`[data-idea="${CSS.escape(id)}"]`)?.focus();
              }}
            >
              Show {shown.length - cut.length} more
            </Button>
          )}
        </>
      )}
    </section>
  );
}

function Filter({ on, count, onClick, children }: { on: boolean; count: number; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 pointer-coarse:h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-sm font-medium outline-ring transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none",
        on ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-secondary",
      )}
    >
      {children} <span className={cn("font-normal tabular-nums", !on && "text-muted-foreground")}>{count}</span>
    </button>
  );
}
