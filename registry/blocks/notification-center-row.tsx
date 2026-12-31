"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import type { NotificationAction, NotificationItem } from "@/components/presets/notification-center-state";
import { cn } from "@/lib/utils";

const ease = "duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

function timeAgo(at: NotificationItem["at"], now: number, locale: string) {
  const date = new Date(at);
  const minutes = Math.max(Math.floor((now - date.getTime()) / 60_000), 0);
  const write = (value: number, unit: string) => new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "narrow" }).format(value);
  if (minutes < 1) return "Now";
  if (minutes < 60) return write(minutes, "minute");
  if (minutes < 60 * 24) return write(Math.floor(minutes / 60), "hour");
  if (minutes < 60 * 24 * 7) return write(Math.floor(minutes / 60 / 24), "day");
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(date);
}

export interface NotificationRowProps {
  item: NotificationItem;
  /** The time now. Null on the server, which does not know the time of the reader. */
  now: number | null;
  locale: string;
  isFresh: boolean;
  isLeaving: boolean;
  /** The place in the list. The dots go out from top to bottom. */
  index: number;
  canTakeBack: boolean;
  onOpen: () => void;
  onRead: (read: boolean) => void;
  /** False when it did not save. */
  onAct: (action: NotificationAction, text?: string) => Promise<boolean>;
  onTakeBack: () => void;
}

export function NotificationRow({ item, now, locale, isFresh, isLeaving, index, canTakeBack, onOpen, onRead, onAct, onTakeBack }: NotificationRowProps) {
  const { person, icon, title, text, at, href, read, actions = [], result } = item;
  const [writing, setWriting] = useState<{ action: NotificationAction; text?: string }>();
  const area = useRef<HTMLDivElement>(null);
  /** The button that people pressed goes away, so the focus moves to what takes its place. */
  const isInside = useRef(false);

  useEffect(() => {
    if (isInside.current) area.current?.querySelector<HTMLElement>("input, button")?.focus();
  }, [result, writing]);

  function choose(action: NotificationAction) {
    if (action.asksForText) setWriting({ action });
    else onAct(action);
  }

  const Name = href ? "a" : "button";
  return (
    <div
      inert={isLeaving}
      className={cn("grid transition-[grid-template-rows,opacity]", ease, isLeaving ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]", isFresh && "starting:grid-rows-[0fr] starting:opacity-0")}
    >
      <div className="min-h-0 min-w-0 overflow-y-clip">
        <div className={cn("group/row relative flex gap-3 border-b [li:last-child_&]:border-b-0 py-3 pr-2 pl-4 transition-colors duration-300 hover:bg-accent/60")}>
          {person ? (
            <Avatar name={person.name} src={person.src} size="sm" aria-hidden="true" className="mt-px" />
          ) : (
            <span aria-hidden="true" className="mt-px grid size-7 shrink-0 place-items-center rounded-md border bg-card text-foreground [&_svg]:size-4">
              {icon ?? <span className="size-1.5 rounded-full bg-current" />}
            </span>
          )}
          <div className="min-w-0 flex-1 text-sm">
            <p className={cn("leading-5 text-pretty wrap-anywhere transition-colors duration-300", read && "text-muted-foreground")}>
              {/* The whole row can be pressed, not only the words. */}
              <Name
                data-notification="open"
                {...(href ? { href } : { type: "button" as const })}
                onClick={onOpen}
                className="cursor-pointer rounded-sm text-left outline-ring after:absolute after:inset-0 after:-outline-offset-2 after:outline-ring focus-visible:outline-none focus-visible:after:outline-2"
              >
                {!read && <span className="sr-only">Unread. </span>}
                {person && <span className={cn("font-medium transition-colors duration-300", !read && "text-foreground")}>{person.name} </span>}
                {title}
              </Name>
            </p>
            {text && <p className="-mr-14 mt-0.5 line-clamp-3 leading-5 text-pretty wrap-anywhere text-muted-foreground">{text}</p>}
            {(actions.length > 0 || result) && (
              <div ref={area} onFocus={() => (isInside.current = true)} onBlur={() => (isInside.current = false)} className="relative w-fit max-w-full has-[form]:w-full">
                {result ? (
                  <p className={cn("flex min-h-8 items-start gap-2 pt-2 leading-5 text-muted-foreground transition-[opacity,translate]", ease, canTakeBack && "starting:-translate-x-1.5 starting:opacity-0")}>
                    <Check draws={canTakeBack} />
                    <span className="min-w-0 wrap-anywhere">{result}</span>
                    {canTakeBack && (
                      <TextButton onClick={onTakeBack}>Undo</TextButton>
                    )}
                  </p>
                ) : writing ? (
                  <form
                    className={cn("flex gap-2 pt-2.5 transition-opacity", ease, "starting:opacity-0")}
                    onSubmit={async (event) => {
                      event.preventDefault();
                      const words = String(new FormData(event.currentTarget).get("text")).trim();
                      if (!words) return;
                      setWriting(undefined);
                      // What people wrote comes back when it did not save.
                      if (!(await onAct(writing.action, words))) setWriting({ action: writing.action, text: words });
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "Escape") return;
                      // Closes only the reply, not the whole list.
                      event.preventDefault();
                      event.stopPropagation();
                      setWriting(undefined);
                    }}
                  >
                    <Input
                      name="text"
                      autoComplete="off"
                      defaultValue={writing.text}
                      aria-label={`${writing.action.label} to ${person?.name ?? title}`}
                      placeholder={person ? `${writing.action.label} to ${person.name.split(" ")[0]}` : writing.action.label}
                      className="h-8"
                    />
                    <Button type="submit" size="sm">
                      Send
                    </Button>
                  </form>
                ) : (
                  <div className="flex flex-wrap gap-2 pt-2.5">
                    {actions.map((action, place) => (
                      <Button key={action.id} variant={place === 0 && actions.length > 1 ? "default" : "secondary"} size="sm" className="h-7 px-2.5 text-xs pointer-coarse:h-9 pointer-coarse:px-3.5" onClick={() => choose(action)}>
                        {action.label}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-start gap-0.5">
            <time dateTime={now === null ? undefined : new Date(at).toISOString()} className="min-w-8 text-right text-xs leading-5 text-muted-foreground tabular-nums">
              {now !== null && timeAgo(at, now, locale)}
            </time>
            <button
              type="button"
              data-notification="dot"
              aria-label={read ? "Mark as unread" : "Mark as read"}
              title={read ? "Mark as unread" : "Mark as read"}
              onClick={() => onRead(!read)}
              className="group/dot relative -mt-1.5 grid size-8 cursor-pointer place-items-center rounded-(--radius-button) outline-ring focus-visible:outline-2 focus-visible:-outline-offset-4"
            >
              {/* A full dot is unread. On a read row the empty ring shows up when people get close. */}
              <span className={cn("absolute size-2 rounded-full border border-muted-foreground opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-visible/dot:opacity-100 pointer-coarse:opacity-60", !read && "invisible")} />
              <span
                style={{ transitionDelay: `${Math.min(index, 14) * 22}ms` } as CSSProperties}
                className={cn("size-2 rounded-full bg-primary transition-[scale,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/dot:scale-125 motion-reduce:transition-none", read && "scale-0! opacity-0")}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TextButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative shrink-0 cursor-pointer rounded-sm font-medium text-foreground underline decoration-foreground/30 underline-offset-4 outline-ring after:absolute after:-inset-x-1.5 after:-inset-y-1 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {children}
    </button>
  );
}

function Check({ draws }: { draws: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-success" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path
        d="m5 12.5 4.5 4.5L19 7.5"
        pathLength={1}
        strokeDasharray="1 2"
        className={cn("transition-[stroke-dashoffset] delay-100 duration-300 motion-reduce:transition-none", draws && "starting:[stroke-dashoffset:1]")}
      />
    </svg>
  );
}

const kinds = { ArrowDown: 1, ArrowUp: -1 };

/** Arrow keys go to the same control in the next row, so people can go down the dots. */
export function moveWithArrows(event: KeyboardEvent<HTMLElement>) {
  const from = event.target as HTMLElement;
  if (from.matches("input, [role=radio]")) return;
  const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-row]")];
  const at = rows.findIndex((row) => row.contains(from));
  const to = event.key in kinds ? rows[Math.max(at + kinds[event.key as keyof typeof kinds], 0)] : event.key === "Home" ? rows[0] : event.key === "End" ? rows.at(-1) : undefined;
  if (!to) return;
  event.preventDefault();
  to.querySelector<HTMLElement>(`[data-notification=${from.dataset.notification === "dot" ? "dot" : "open"}]`)?.focus();
}
