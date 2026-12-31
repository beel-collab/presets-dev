"use client";

import { type KeyboardEvent, type ReactNode, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button, type ButtonProps } from "@/components/presets/button";
import { isLate, type Question } from "@/components/presets/support-inbox-state";
import { channelNames, OwnerMenu, SnoozeMenu, SupportIcon, type SupportIconName } from "@/components/presets/support-actions";
import { type Desk, firstName, minutesSince, writeWait, writeWhen } from "@/components/presets/support-talk";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

const awayIcons = { answered: "answered", snoozed: "snooze", closed: "close" } as const;

/** A circle that fills up until the time the team promised is over. Gray, then orange, then red with an exclamation mark. */
export function WaitMark({ question, now, hours, className }: { question: Question; now: string; hours: number; className?: string }) {
  const { state, since } = question;
  const place = "grid size-5 shrink-0 place-items-center";
  if (state !== "open") {
    return (
      <span aria-hidden="true" className={cn(place, "text-muted-foreground", className)}>
        <SupportIcon name={awayIcons[state]} />
      </span>
    );
  }
  const used = minutesSince(since, now) / hours / 60;
  return (
    <span aria-hidden="true" className={cn(place, used >= 1 ? "text-destructive" : used >= 0.5 ? "text-orange-ink" : "text-muted-foreground", className)}>
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        {used >= 1 ? (
          <>
            <circle cx="8" cy="8" r="7" fill="currentColor" stroke="none" />
            <path d="M8 4.5v4M8 11.2v.1" className="stroke-background" />
          </>
        ) : (
          <>
            <circle cx="8" cy="8" r="6.25" />
            {/* A line as thick as the circle is wide, drawn only part of the way around. */}
            <circle cx="8" cy="8" r="2" strokeWidth="4" strokeLinecap="butt" pathLength={1} strokeDasharray={`${used} 2`} transform="rotate(-90 8 8)" />
          </>
        )}
      </svg>
    </span>
  );
}

/** The open row has room for words. The others show icons while people are at them. */
function RowButton({ name, icon, ...props }: ButtonProps & { name?: string; icon?: SupportIconName }) {
  if (!icon) return <Button variant="secondary" size="sm" {...props} className="relative z-1" />;
  return (
    <Button variant="ghost" size="icon" aria-label={name} title={name} {...props} className="relative z-1 size-7 text-muted-foreground hover:bg-foreground/10!">
      <SupportIcon name={icon} />
    </Button>
  );
}

export type RowMenu = "owner" | "snooze" | undefined;

export interface InboxRowProps {
  desk: Desk;
  /** The team promises an answer within this many hours. */
  hours: number;
  question: Question;
  draft: string;
  isOpen: boolean;
  isUnsaved: boolean;
  /** Another person answered it just now. */
  isHeld: boolean;
  /** Tab stops at one row. The arrow keys go to the others. */
  isTabStop: boolean;
  /** Small screens open a sheet, so the row has no buttons of its own. */
  hasActions: boolean;
  menu: RowMenu;
  onMenu: (menu: RowMenu) => void;
  onPress: (isKey: boolean) => void;
  onFocus: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onOwner: (owner?: string) => void;
  onSnooze: (until: string) => void;
  onClose: () => void;
  /** Where the focus goes when a menu closes, since the row may be gone by then. */
  finalFocus: () => HTMLElement | true;
  /** What opens under the row. */
  children?: ReactNode;
}

export function InboxRow({ desk, hours, question, draft, isOpen, isUnsaved, isHeld, isTabStop, hasActions, menu, onMenu, onPress, onFocus, onKeyDown, onOwner, onSnooze, onClose, finalFocus, children }: InboxRowProps) {
  const { id, customer, subject, channel, messages, owner, state, since, until, writer } = question;
  // Hundreds of rows need no menus. Only the one people are at has them.
  const [isNear, setIsNear] = useState(false);
  const showActions = hasActions && (isNear || isOpen || menu !== undefined);
  const { now } = desk;
  const late = isLate(question, now, hours);
  const last = messages.at(-1);
  const wait = state === "open" ? writeWait(minutesSince(since, now)) : state === "snoozed" && until ? writeWhen(until, now) : writeWhen(since, now);
  const closeWord = state === "closed" ? "Open again" : "Close";
  const ownerFace = owner ? (
    <Avatar name={owner} size="sm" aria-hidden="true" className="size-6 text-[0.625rem]" />
  ) : (
    <span className="grid size-6 place-items-center rounded-full border border-dashed border-input text-muted-foreground" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
    </span>
  );

  return (
    <li
      data-row={id}
      onPointerEnter={(event) => event.pointerType === "mouse" && setIsNear(true)}
      onPointerLeave={() => setIsNear(false)}
      onFocus={() => setIsNear(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setIsNear(false)}
      className={cn("relative border-b bg-background", isOpen && "z-1 bg-muted")}
    >
      <div
        className={cn(
          "relative grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-2.5 text-sm outline-ring transition-colors has-[[data-open]:focus-visible]:outline-2 has-[[data-open]:focus-visible]:-outline-offset-2",
          "@2xl:h-10 @2xl:grid-cols-[1.25rem_9rem_1rem_minmax(0,1fr)_1.5rem_5rem] @2xl:gap-x-4 @2xl:px-6 @2xl:py-0",
          !isOpen && "hover:bg-accent",
        )}
      >
        <WaitMark hours={hours} question={question} now={now} className="@max-2xl:row-span-3 @max-2xl:row-start-1 @max-2xl:mt-0.5 @max-2xl:self-start" />
        <button
          type="button"
          data-open
          tabIndex={isTabStop ? 0 : -1}
          aria-expanded={isOpen}
          aria-keyshortcuts="t a s e"
          onClick={(event) => onPress(event.detail === 0)}
          onFocus={onFocus}
          onKeyDown={onKeyDown}
          className={cn("cursor-pointer truncate text-left leading-6 outline-none after:absolute after:inset-0", state === "open" && !isHeld ? "font-medium" : "text-muted-foreground")}
        >
          {customer}
          <span className="sr-only">
            : {subject}. {state === "open" ? `Waits for ${wait}${late ? ", too long" : ""}` : wait}. {owner ? `With ${owner}` : "Not taken"}.
          </span>
        </button>
        <span aria-hidden="true" title={channelNames[channel]} className="hidden text-muted-foreground @2xl:block">
          <SupportIcon name={channel} className="size-4" />
        </span>
        {/* With little room the subject has a line of its own, as wide as the row, and the message is below it. */}
        <span className={cn("flex min-w-0 gap-3 leading-6 @max-2xl:contents", isOpen && hasActions && "@2xl:pr-40")}>
          <span className={cn("block leading-6 @max-2xl:col-span-2 @max-2xl:col-start-2 @max-2xl:row-start-2 @max-2xl:line-clamp-2 @max-2xl:text-balance @2xl:truncate @2xl:shrink-0", isOpen ? "@2xl:max-w-full" : "@2xl:max-w-[70%]", (state !== "open" || isHeld) && "text-muted-foreground")}>{subject}</span>
          <span className={cn("block min-w-0 truncate leading-6 text-muted-foreground @max-2xl:col-start-2 @max-2xl:row-start-3 @2xl:flex-1", !owner && "@max-2xl:col-span-2")}>
            {isUnsaved ? (
              <span className="font-medium text-destructive">Not saved</span>
            ) : isHeld ? (
              `${firstName(last?.from ?? "")} answered just now`
            ) : writer ? (
              <TextShimmer>{`${firstName(writer)} is answering`}</TextShimmer>
            ) : draft ? (
              `Draft: ${draft}`
            ) : (
              !isOpen && `${last?.isTeam ? `${firstName(last.from)}: ` : ""}${last?.text ?? ""}`
            )}
          </span>
        </span>
        <span className={cn("relative @max-2xl:col-start-3 @max-2xl:row-start-3 @max-2xl:-my-0.5 @max-2xl:justify-self-end", !owner && "@max-2xl:hidden")}>
          {/* Keeps the place, also when the buttons lie over it. */}
          <span className={cn("block", showActions && "invisible")}>{ownerFace}</span>
          {showActions && (
            <span className={cn("absolute top-1/2 right-0 flex -translate-y-1/2 items-center rounded-md pl-1", isOpen ? "gap-1.5 bg-muted" : "bg-accent")}>
              <SnoozeMenu
                now={now}
                open={menu === "snooze"}
                onOpenChange={(open) => onMenu(open ? "snooze" : undefined)}
                onSnooze={onSnooze}
                align="end"
                finalFocus={finalFocus}
                trigger={isOpen ? <RowButton>Snooze</RowButton> : <RowButton name="Snooze" icon="snooze" />}
              />
              {isOpen ? <RowButton onClick={onClose}>{closeWord}</RowButton> : <RowButton name={closeWord} icon={state === "closed" ? "open" : "close"} onClick={onClose} />}
              <OwnerMenu
                desk={desk}
                owner={owner}
                open={menu === "owner"}
                onOpenChange={(open) => onMenu(open ? "owner" : undefined)}
                onOwner={onOwner}
                align="end"
                finalFocus={finalFocus}
                trigger={
                  isOpen && !owner ? (
                    <RowButton>
                      Give to<span className="sr-only"> someone</span>
                    </RowButton>
                  ) : (
                    <button type="button" title={owner ?? "Not taken"} aria-label={owner ? `With ${owner}. Give it to someone` : "Give it to someone"} className={cn("relative z-1 block cursor-pointer rounded-full outline-ring focus-visible:outline-2 focus-visible:outline-offset-2", !isOpen && "ml-2")}>
                      {ownerFace}
                    </button>
                  )
                }
              />
            </span>
          )}
        </span>
        <span aria-hidden="true" className={cn("text-right whitespace-nowrap tabular-nums @max-2xl:col-start-3 @max-2xl:row-start-1 @max-2xl:text-xs", late && !isHeld ? "font-medium text-destructive" : "text-muted-foreground")}>
          {wait}
        </span>
      </div>
      {children}
    </li>
  );
}
