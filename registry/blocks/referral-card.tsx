"use client";

import { type ComponentProps, type ReactNode, useState, useSyncExternalStore } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card, CardDescription, CardTitle } from "@/components/presets/card";
import { CopyButton } from "@/components/presets/copy-button";
import { Input } from "@/components/presets/input";
import { Progress } from "@/components/presets/progress";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface ReferralFriend {
  id: string;
  /** The name, or the email of somebody who did not come yet. */
  name: string;
  src?: string;
  /** Only friends who are "done" count for the next reward. */
  status: "invited" | "joined" | "done";
  /** The day of the last change, as year-month-day. */
  date: string;
}

export interface ReferralReward {
  /** How many friends it takes, counted from the first one. */
  friends: number;
  /** What people get, such as "3 months free". */
  title: string;
}

export interface ReferralCardProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  /** The offer in a few words, such as "Give €20, get €20". */
  title: ReactNode;
  /** What both get, and when. */
  description: ReactNode;
  /** The whole address, with https. */
  link: string;
  /** The newest first. null while they load. */
  friends: ReferralFriend[] | null;
  /** From the smallest number of friends to the largest. */
  rewards?: ReferralReward[];
  /** What people earned so far, such as "€80". */
  earned?: ReactNode;
  /** Reminds a friend who was invited. Throw an error when it did not work. */
  onRemind?: (friend: ReferralFriend) => Promise<unknown>;
  /** Your own words for how far a friend is. */
  statusLabels?: Record<ReferralFriend["status"], string>;
  locale?: string;
}

const usualLabels = { invited: "Invited", joined: "Signed up", done: "Subscribed" };
const badges = { invited: { variant: "secondary" }, joined: { variant: "blue" }, done: { variant: "green", sign: "check" } } as const;
const shown = 5;
const noChange = () => () => {};

/** An offer to bring friends: the link, who came, and how far the next reward is. */
export function ReferralCard({ title, description, link, friends, rewards = [], earned, onRemind, statusLabels = usualLabels, locale = "en-US", className, ...props }: ReferralCardProps) {
  const [all, setAll] = useState(false);
  const canShare = useSyncExternalStore(noChange, () => "share" in navigator, () => false);
  const list = friends ?? [];
  const came = list.filter(({ status }) => status === "done");
  const day = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }).format;

  return (
    <Card data-slot="referral-card" className={cn("@container w-full gap-0 overflow-hidden p-0 text-sm", className)} {...props}>
      <div className="grid grid-cols-1 @2xl:grid-cols-2">
        <div className="flex flex-col p-5 @2xl:p-6">
          <CardTitle className="text-3xl leading-tight tracking-tight text-balance">{title}</CardTitle>
          <CardDescription className="mt-2 text-base text-pretty">{description}</CardDescription>
          <div className="mt-6 flex flex-wrap gap-2">
            <Input readOnly dir="ltr" value={link.replace(/^https?:\/\//, "")} aria-label="Your link" onFocus={(event) => event.target.select()} className="h-11 w-full min-w-0 text-ellipsis" />
            <CopyButton value={link} variant="default" size="lg" className="flex-1">
              Copy link
            </CopyButton>
            {canShare && (
              // People may close the list of apps without choosing one. That is not a failure.
              <Button variant="secondary" size="lg" className="flex-1" onClick={() => navigator.share({ url: link }).catch(() => {})}>
                Share
              </Button>
            )}
          </div>
          {friends && rewards.length > 0 && <Way came={came} rewards={rewards} className="mt-8 @2xl:mt-10" />}
        </div>
        <div className="border-t p-5 @2xl:border-s @2xl:border-t-0 @2xl:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h4 className="font-semibold">Your friends</h4>
            {earned && (
              <p className="text-muted-foreground">
                <span className="font-semibold text-foreground tabular-nums">{earned}</span> earned
              </p>
            )}
          </div>
          {friends === null ? (
            <div role="status" aria-label="Loading your friends" className="mt-4 grid gap-4">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-3">
                  <Skeleton className="size-9 rounded-full" />
                  <Skeleton className="h-4 w-36" />
                </div>
              ))}
            </div>
          ) : list.length === 0 ? (
            <p className="mt-2 text-pretty text-muted-foreground">Nobody came yet. Send your link to the first one.</p>
          ) : (
            <ul className="mt-1 divide-y">
              {list.slice(0, all ? undefined : shown).map((friend) => (
                <Friend key={friend.id} friend={friend} date={day(new Date(friend.date))} label={statusLabels[friend.status]} onRemind={onRemind} />
              ))}
            </ul>
          )}
          {list.length > shown && (
            <Button variant="ghost" size="sm" aria-expanded={all} onClick={() => setAll(!all)} className="-ms-3 mt-1">
              {all ? "Show fewer" : `Show all ${list.length}`}
              <svg viewBox="0 0 24 24" className={cn("size-4 text-muted-foreground transition-transform motion-reduce:transition-none", all && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

/** One place for each friend up to the next reward. The ones who came sit in them. */
function Way({ came, rewards, className }: { came: ReferralFriend[]; rewards: ReferralReward[]; className: string }) {
  const count = came.length;
  const at = rewards.findIndex(({ friends }) => friends > count);
  const next = rewards[at];
  const reached = rewards.slice(0, next ? at : undefined);
  // A short way starts at the first friend, so every friend who came has a place.
  const from = next && next.friends <= 6 ? 0 : (reached.at(-1)?.friends ?? 0);
  const yours = reached.length > 0 && (
    <p className="mt-3 flex items-start gap-1.5 text-muted-foreground">
      <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-success" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 6 9 17l-5-5" />
      </svg>
      Already yours: {reached.map(({ title }) => title).join(", ")}
    </p>
  );
  if (!next) {
    return (
      <div className={className}>
        <p className="text-lg font-semibold tracking-tight">You got every reward</p>
        {yours}
      </div>
    );
  }

  const missing = next.friends - count;
  const places = next.friends - from;
  // The newest friend is first in the list, and last on the way.
  const seated = came.toReversed().slice(from);
  return (
    <div className={className}>
      <p className="text-lg leading-snug font-semibold tracking-tight text-balance">
        {missing} more {missing === 1 ? "friend" : "friends"} for {next.title}
      </p>
      {places > 6 ? (
        <Progress value={count - from} max={places} label={<span className="sr-only">Friends for {next.title}</span>} valueText={`${count - from} of ${places}`} className="mt-2" />
      ) : (
        <div role="img" aria-label={`${places - missing} of ${places} friends`} className="mt-4 flex items-center">
          {Array.from({ length: places }, (_, index) => {
            const friend = seated[index];
            return (
              <span key={index} className="contents">
                <span className="relative grid aspect-square w-11 min-w-0 shrink place-items-center rounded-full border-2 border-dashed border-input">
                  {friend && (
                    <span className="absolute -inset-0.5 transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)] motion-reduce:transition-none starting:scale-50 starting:opacity-0">
                      <Avatar name={friend.name} src={friend.src} className="size-full text-sm" />
                    </span>
                  )}
                </span>
                <span className={cn("h-0.5 min-w-1.5 flex-1", friend ? "bg-foreground" : "bg-input")} />
              </span>
            );
          })}
          <span className="grid aspect-square w-13 min-w-0 shrink place-items-center rounded-xl bg-yellow-soft text-yellow-ink">
            <svg viewBox="0 0 24 24" className="size-6 max-w-3/4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M3 8h18v4H3zM12 8v13M12 8S11 3 8 3a2.5 2.5 0 0 0 0 5M12 8s1-5 4-5a2.5 2.5 0 0 1 0 5" />
            </svg>
          </span>
        </div>
      )}
      {yours}
    </div>
  );
}

function Friend({ friend, date, label, onRemind }: { friend: ReferralFriend; date: string; label: string; onRemind?: ReferralCardProps["onRemind"] }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const { name, src, status } = friend;
  const canRemind = status === "invited" && onRemind;

  async function remind() {
    setState("sending");
    try {
      await onRemind?.(friend);
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 py-3">
      <Avatar name={name} src={src} className="row-span-2" />
      {/* On a phone the button goes below, so an email has the whole width. */}
      <p title={name} className={cn("line-clamp-2 self-end font-medium wrap-anywhere", canRemind && "@max-sm:col-span-2")}>
        {/* A long email goes on a second line after the @. */}
        {name.split(/(?<=@)/).map((part, index) => (
          <span key={index}>
            {index > 0 && <wbr />}
            {part}
          </span>
        ))}
      </p>
      <p role={state === "failed" ? "alert" : "status"} className={cn("col-start-2 self-start text-muted-foreground", canRemind && "@max-sm:self-center", state === "failed" && "text-destructive")}>
        {state === "failed" ? "The reminder was not sent." : state === "sent" ? "Reminder sent" : date}
      </p>
      {canRemind ? (
        <Button variant="secondary" size="sm" className="col-start-3 @max-sm:row-start-2 @sm:row-span-2 @sm:row-start-1" disabled={state === "sent"} focusableWhenDisabled loading={state === "sending"} aria-label={`${state === "failed" ? "Try again to remind" : "Remind"} ${name}`} onClick={remind}>
          {state === "failed" ? "Try again" : "Remind"}
        </Button>
      ) : (
        <Badge {...badges[status]} className="col-start-3 row-span-2 row-start-1">{label}</Badge>
      )}
    </li>
  );
}
