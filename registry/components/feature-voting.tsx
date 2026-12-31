"use client";

import { type ComponentProps, useRef, useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Badge, type BadgeProps } from "@/components/presets/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/presets/tabs";
import { cn } from "@/lib/utils";

export interface VoteButtonProps extends Omit<ComponentProps<"button">, "children"> {
  /** What people vote for. Screen readers say it. */
  feature: string;
  /** All votes, with the one of this person. */
  votes: number;
  voted?: boolean;
}

export function VoteButton({ feature, votes, voted = false, className, ...props }: VoteButtonProps) {
  return (
    <button
      type="button"
      data-slot="vote-button"
      aria-pressed={voted}
      className={cn(
        "relative z-10 flex h-15 w-14 shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border text-sm font-semibold outline-ring transition-[background-color,border-color,color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
        voted ? "border-primary bg-primary text-primary-foreground hover:bg-primary/85" : "border-input bg-card hover:border-foreground/40 hover:bg-accent",
        className,
      )}
      {...props}
    >
      <span className="sr-only">Vote for “{feature}”, </span>
      <AnimatedCounter value={votes} className="leading-none" />
      <span className="sr-only">{votes === 1 ? "vote" : "votes"}</span>
      {/* Both words are always there, so the button keeps its width. */}
      <span aria-hidden="true" className="grid text-xs leading-none font-medium *:[grid-area:1/1]">
        {[
          { word: "Vote", sign: "m3 10.5 5-5 5 5", isShown: !voted },
          { word: "Voted", sign: "m3.5 8.5 3 3 6-7", isShown: voted },
        ].map(({ word, sign, isShown }) => (
          <span key={word} className={cn("inline-flex items-center justify-center gap-0.5 transition-opacity duration-150 motion-reduce:transition-none", !isShown && "opacity-0")}>
            <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
              <path d={sign} />
            </svg>
            {word}
          </span>
        ))}
      </span>
    </button>
  );
}

const states = {
  review: { label: "Under review", variant: "secondary", sign: "dot" },
  planned: { label: "Planned", variant: "yellow", sign: "clock" },
  started: { label: "In progress", variant: "blue", sign: "pencil" },
  done: { label: "Done", variant: "green", sign: "check" },
  declined: { label: "Not planned", variant: "outline", sign: "cross" },
} satisfies Record<string, { label: string } & BadgeProps>;

export type FeatureState = keyof typeof states;

export interface VotingFeature {
  id: string;
  title: string;
  /** One or two sentences more. */
  text?: string;
  /** All votes, with the one of this person. */
  votes: number;
  /** This person voted for it. */
  voted?: boolean;
  /** How far it is. A feature that is done or declined takes no more votes. */
  state?: FeatureState;
}

export interface FeatureVotingProps extends Omit<ComponentProps<"ul">, "children"> {
  /** In the order you want. The list does not move while people vote. */
  features: VotingFeature[];
  /** Saves the vote, or takes it back. When it throws, the count goes back and the row says so. */
  onVote: (id: string, voted: boolean) => unknown;
  /** Shows a tab for all of them and one for each state in the list, with the numbers. */
  tabs?: boolean;
}

export function FeatureVoting({ features, onVote, tabs = false, className, ...props }: FeatureVotingProps) {
  /** What people pressed here. The numbers from outside may be older than that. */
  const [pressed, setPressed] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState<string[]>([]);
  const [tab, setTab] = useState<FeatureState | "all">("all");
  /** Votes for one feature are saved one after the other. */
  const lines = useRef(new Map<string, { count: number; saved: boolean; line: Promise<void> }>());

  function vote(id: string, before: boolean) {
    const mine = lines.current.get(id) ?? { count: 0, saved: before, line: Promise.resolve() };
    lines.current.set(id, mine);
    const turn = ++mine.count;
    setFailed((all) => all.filter((one) => one !== id));
    setPressed((all) => ({ ...all, [id]: !before }));
    mine.line = mine.line.then(async () => {
      // People pressed again since then, so only the last answer counts.
      if (turn !== mine.count || mine.saved === !before) return;
      try {
        await onVote(id, !before);
        mine.saved = !before;
      } catch {
        if (turn !== mine.count) return;
        setPressed((all) => ({ ...all, [id]: mine.saved }));
        setFailed((all) => [...all, id]);
      }
    });
  }

  const used = (Object.keys(states) as FeatureState[]).filter((state) => features.some((feature) => feature.state === state));
  // The last feature of a state can go away while its tab is open.
  const open = tabs && tab !== "all" && used.includes(tab) ? tab : "all";
  const shown = features.filter(({ state }) => open === "all" || state === open);

  const list = (
    <ul data-slot="feature-voting" className={cn("w-full divide-y rounded-xl bg-card shadow-(--shadow-box)", !tabs && className)} {...props}>
      {features.length === 0 && <li className="px-5 py-10 text-center text-sm text-muted-foreground">There is nothing to vote on yet.</li>}
      {shown.map(({ id, title, text, votes: counted, voted: known = false, state }) => {
        const voted = pressed[id] ?? known;
        const votes = counted + Number(voted) - Number(known);
        const { label, ...look } = state ? states[state] : {};
        return (
          <li key={id} className="flex items-center gap-4 p-4">
            {state === "done" || state === "declined" ? (
              <p className="flex h-15 w-14 shrink-0 flex-col items-center justify-center gap-1 text-sm leading-none font-semibold text-muted-foreground tabular-nums">
                {votes.toLocaleString("en-US")}
                <span className="text-xs font-normal">{votes === 1 ? "vote" : "votes"}</span>
              </p>
            ) : (
              <VoteButton feature={title} votes={votes} voted={voted} onClick={() => vote(id, voted)} />
            )}
            <div className="@container min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {/* With little room the state has its own line in every row. */}
                <p className="font-semibold text-pretty wrap-anywhere @max-xs:w-full">{title}</p>
                {label && <Badge {...look} className="@max-xs:my-1">{label}</Badge>}
              </div>
              {text && <p className="mt-0.5 text-sm text-pretty text-muted-foreground wrap-anywhere">{text}</p>}
              {failed.includes(id) && (
                <p role="alert" className="mt-1 text-sm text-destructive">
                  Your vote was not saved. Try again.
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
  if (!tabs) return list;

  return (
    <Tabs value={open} onValueChange={setTab} className={cn("gap-3", className)}>
      <TabsList aria-label="State" className="[scrollbar-width:none]">
        {(["all", ...used] as const).map((name) => (
          <TabsTrigger key={name} value={name}>
            {name === "all" ? "All" : states[name].label}
            <span className="text-xs font-normal text-muted-foreground tabular-nums">{name === "all" ? features.length : features.filter(({ state }) => state === name).length}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={open} className="rounded-xl">
        {list}
      </TabsContent>
    </Tabs>
  );
}
