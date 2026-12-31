"use client";

import { flushSync } from "react-dom";
import { Card } from "@/components/presets/card";
import { CheckRow } from "@/components/presets/release-checklist-row";
import { ReleaseStage } from "@/components/presets/release-checklist-stage";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface ReleaseCheck {
  id: string;
  /** What must be true, such as "Paying works in every browser". For a person, what they look at. */
  title: string;
  state: "waiting" | "running" | "passed" | "failed";
  /** What came out, or what went wrong, in one sentence. */
  detail?: string;
  /** The release cannot start before this is fine. Without it, it only warns. */
  blocks?: boolean;
  /** Nobody can pass it over. */
  strict?: boolean;
  /** The person who has to say yes. Without one, the check runs by itself. */
  person?: { name: string; src?: string; /** The person who is looking at this page. */ you?: boolean };
  /** Somebody decided that the release can go out without it. */
  passedOver?: { by: string; reason: string };
}

export interface Rollout {
  state: "waiting" | "rolling" | "stopped" | "done" | "back";
  /** How many people have the new version now, from 0 to 100. */
  percent: number;
  /** When it goes on to the next step by itself, in milliseconds, as Date.now() gives it. */
  since?: number;
  nextAt?: number;
  /** Why it stopped, when it stopped by itself. */
  problem?: string;
  /** How the new version does, next to the old one. */
  health?: { label: string; before: string; now: string; bad?: boolean }[];
}

export interface Release {
  /** The new version, such as "4.2", and the one people have now. */
  version: string;
  previous: string;
  title: string;
  /** One line about it, such as the day and the number of changes. */
  summary?: string;
  /** How many people use it. */
  people: number;
  /** The steps in percent. The last one is 100. */
  steps: number[];
}

/** Throw an error when something did not work: people see it and can try again. Without an optional one, its button is not there. */
export interface ReleaseHandlers {
  onRun?: (check: string) => Promise<unknown>;
  onApprove?: (check: string) => Promise<unknown>;
  onRemind?: (check: string) => Promise<unknown>;
  onPassOver?: (check: string, reason: string) => Promise<unknown>;
  /** The check counts again. */
  onCountAgain?: (check: string) => Promise<unknown>;
  onStart: () => Promise<unknown>;
  /** Goes on to the next step at once, or goes on after a stop. */
  onGoOn?: () => Promise<unknown>;
  onStop: () => Promise<unknown>;
  /** Gives everyone the old version again. */
  onTakeBack: () => Promise<unknown>;
}

export interface ReleaseChecklistProps extends ReleaseHandlers {
  /** The release and its checks, as your server knows them now. Leave them out while you load. */
  release?: Release;
  checks?: ReleaseCheck[];
  /** How far it is. Without it, the release has not started. */
  rollout?: Rollout;
  /** Shows gray shapes, also when the release or its checks are missing. */
  loading?: boolean;
  locale?: string;
  className?: string;
}

/** This one still holds the release back. */
export const holds = ({ blocks, state, passedOver }: ReleaseCheck) => Boolean(blocks) && state !== "passed" && !passedOver;

const notStarted: Rollout = { state: "waiting", percent: 0 };

/** What must be true before a release, and then the release itself, step by step. */
export function ReleaseChecklist({ release, checks, rollout, loading, ...props }: ReleaseChecklistProps) {
  // Without the checks nobody knows what holds it back, so it must not look ready.
  if (loading || !release || !checks) return <Loading className={props.className} />;
  return <ReleaseView release={release} checks={checks} rollout={rollout ?? notStarted} {...props} />;
}

function ReleaseView({ release, checks, rollout, onRun, onApprove, onRemind, onPassOver, onCountAgain, locale = "en-US", className, ...actions }: Required<Pick<ReleaseChecklistProps, "release" | "checks" | "rollout">> & Omit<ReleaseChecklistProps, "loading">) {
  const isOpen = rollout.state === "waiting" || rollout.state === "back";
  const groups = [
    { title: "Checks", place: "", note: "All of them must be fine", list: checks.filter(({ blocks, person }) => blocks && !person) },
    { title: "People", place: "@3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1", note: "All of them must say yes", list: checks.filter(({ blocks, person }) => blocks && person) },
    { title: "Good to know", place: "", note: "These only warn", list: checks.filter(({ blocks }) => !blocks) },
  ].filter(({ list }) => list.length > 0);

  return (
    <Card data-slot="release-checklist" data-state={rollout.state} className={cn("@container w-full max-w-5xl gap-0 p-2 text-sm", className)}>
      <ReleaseStage release={release} rollout={rollout} needed={checks.filter(({ blocks }) => blocks)} holding={checks.filter(holds)} warnings={checks.filter((check) => !check.blocks && check.state === "failed" && !check.passedOver).length} passedOver={checks.filter(({ passedOver }) => passedOver).length} locale={locale} {...actions} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 px-3 pb-3 @3xl:grid-cols-2 @3xl:grid-rows-[auto_1fr] @3xl:px-4">
        {groups.map(({ title, place, note, list }) => (
          <section key={title} aria-label={title} className={cn("min-w-0 pt-5", place)}>
            <h3 className="flex flex-wrap items-baseline justify-between gap-x-3 px-2 pb-1">
              <span className="text-base font-semibold">{title}</span>
              <span className="text-xs font-normal text-muted-foreground">{note}</span>
            </h3>
            <ul>
              {list.map((check) => (
                <CheckRow
                  key={check.id}
                  check={check}
                  canChange={isOpen}
                  onRun={onRun && (() => onRun(check.id))}
                  onApprove={onApprove && (() => onApprove(check.id))}
                  onRemind={onRemind && (() => onRemind(check.id))}
                  onPassOver={onPassOver && ((reason) => onPassOver(check.id, reason))}
                  onCountAgain={onCountAgain && (() => onCountAgain(check.id))}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Card>
  );
}

/** Runs an action, and says if it worked. The page is up to date when it comes back, so the focus can move. */
export async function attempt(action: () => Promise<unknown>, done: (worked: boolean) => void) {
  let worked = true;
  try {
    await action();
  } catch {
    worked = false;
  }
  flushSync(() => done(worked));
}

function Loading({ className }: { className?: string }) {
  return (
    <Card className={cn("@container w-full max-w-5xl gap-0 p-2", className)}>
      <p role="status" className="sr-only">
        Loading the release
      </p>
      <div aria-hidden="true">
        <Skeleton className="h-46 rounded-lg" />
        <div className="grid gap-x-8 px-3 pt-5 pb-3 @3xl:grid-cols-2">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="flex h-14 items-center gap-3">
              <Skeleton className="size-7 rounded-full" />
              <Skeleton style={{ width: `${45 + ((index * 17) % 35)}%` }} />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
