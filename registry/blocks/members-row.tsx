"use client";

import { Fragment, type ReactNode, type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

export const roles = {
  Owner: "Full access, including deleting the workspace.",
  Admin: "Manages members, billing and settings.",
  Member: "Views and edits all projects.",
  Guest: "Views only the projects shared with them.",
};
export type Role = keyof typeof roles;

export interface Member {
  id: string;
  /** Empty for an agent. */
  email: string;
  role: Role;
  /** Empty until they accept the invite. */
  name?: string;
  /** The address of the picture. */
  src?: string;
  /** The day they joined, or the day the invite was sent, as year-month-day. */
  since: string;
  /** Set it for an AI agent: its logo, and what it does here. */
  agent?: { icon: ReactNode; about: string };
  /** The person who is looking at this page. */
  you?: boolean;
}

const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format;
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format;

/** Calls to your server go one after the other, so removing somebody and undo arrive in this order. */
export function useInOrder() {
  const last = useRef<Promise<unknown>>(Promise.resolve());
  return useCallback((call: () => Promise<unknown>) => {
    const next = last.current.then(call);
    last.current = next.catch(() => {});
    return next;
  }, []);
}

/** Opens a space for its content, and closes it again when `open` is false. */
export function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 min-w-0 overflow-y-clip">{children}</div>
    </div>
  );
}

/** On a phone a long address goes on in a second line, so nobody has to guess the end. */
const wraps = "truncate @max-md:leading-4 @max-md:whitespace-normal @max-md:wrap-anywhere";

/** It breaks after the @ or before a dot, and not in the middle of a word. */
function Email({ children }: { children: string }) {
  return children.split(/(?<=@)|(?=\.)/).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

export function MemberRow({
  member,
  problem,
  takeFocus,
  onlyOwner,
  onRole,
  onRemove,
  onSendAgain,
}: {
  member: Member;
  problem?: string;
  /** Moves the focus to the menu of this row when it shows up. */
  takeFocus: boolean;
  /** The last owner keeps the role and cannot be removed. */
  onlyOwner: boolean;
  onRole: (role: Role) => void;
  onRemove: () => void;
  onSendAgain: () => Promise<boolean>;
}) {
  const { name, email, role, since, src, you, agent } = member;
  const [sending, setSending] = useState<"no" | "busy" | "sent">("no");
  const menu = useRef<HTMLButtonElement>(null);
  const title = name ?? email;

  useEffect(() => {
    // Only when nothing else has it, so people who moved on are not pulled back.
    if (takeFocus && document.activeElement === document.body) menu.current?.focus();
  }, [takeFocus]);

  async function sendAgain() {
    if (sending !== "no") return;
    setSending("busy");
    setSending((await onSendAgain()) ? "sent" : "no");
  }

  return (
    // On a phone the address gets the first or the second line, and the role stands at the end of the second.
    <div className="flex min-h-12 items-center gap-x-3 py-2 pr-3 pl-4 @max-md:grid @max-md:grid-cols-[auto_minmax(0,1fr)_auto_2rem] @max-md:gap-x-2 @max-md:py-2 @max-md:pr-2 @lg:pr-4 @lg:pl-4">
      {agent ? (
        <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-md border bg-card text-foreground @max-md:row-span-2 [&_svg]:size-4">{agent.icon}</span>
      ) : (
      <Avatar name={title} src={src} size="sm" aria-hidden="true" className={cn("@max-md:row-span-2", !name && "border border-dashed border-muted-foreground/60 bg-transparent text-muted-foreground")} />
      )}
      <div className="min-w-0 flex-1 text-sm @max-md:contents">
        <p className="flex min-w-0 items-center gap-2 @max-md:col-span-2">
          <span title={title} className={cn("font-medium", name ? "truncate" : wraps)}>
            {name ?? <Email>{email}</Email>}
          </span>
          {you && <Badge variant="secondary">You</Badge>}
          {agent && <Badge variant="outline">Agent</Badge>}
        </p>
        {problem && name ? (
          <p role="alert" className="text-xs text-destructive @max-md:col-start-2 @max-md:row-start-2 @max-md:-mt-1.5">
            {problem}
          </p>
        ) : name ? (
          <p title={agent?.about ?? email} className={cn("text-xs leading-5 text-muted-foreground @max-md:col-start-2 @max-md:row-start-2 @max-md:-mt-1.5", wraps)}>
            {agent ? agent.about : <Email>{email}</Email>}
          </p>
        ) : (
          <p className="text-xs leading-5 text-muted-foreground @max-md:col-start-2 @max-md:row-start-2 @max-md:-mt-1.5">
            {problem ? (
              <span role="alert" className="text-destructive">
                Not sent.{" "}
              </span>
            ) : (
              sending !== "sent" && `Invited ${day(new Date(since))}. `
            )}
            {/* It stays a button after it is sent, so the keyboard keeps its place. */}
            <button
              type="button"
              aria-disabled={sending !== "no" || undefined}
              onClick={sendAgain}
              className="relative -my-0.5 cursor-pointer rounded-sm py-0.5 text-foreground underline decoration-foreground/30 underline-offset-4 outline-ring after:absolute after:-inset-x-1 after:-inset-y-1 hover:decoration-foreground focus-visible:outline-2 aria-disabled:cursor-default aria-disabled:no-underline"
            >
              {sending === "sent" ? "Invite sent" : sending === "busy" ? "Sending…" : "Resend"}
              <span className="sr-only"> to {email}</span>
            </button>
            <span role="status" className="sr-only">
              {sending === "sent" && `Invite sent to ${email}`}
            </span>
          </p>
        )}
      </div>
      {name && <p className="w-32 text-xs text-muted-foreground tabular-nums @max-2xl:hidden">{month(new Date(since))}</p>}
      <Select<Role> value={role} onValueChange={(next) => next && next !== role && onRole(next)}>
        <SelectTrigger aria-label={`Role of ${title}`} className="h-8 w-auto shrink-0 border-transparent px-2 @max-md:col-span-2 @max-md:col-start-3 @max-md:row-start-2 @max-md:-mt-1.5 @max-md:gap-1 bg-transparent hover:bg-accent @lg:w-28">
          <SelectValue className="text-sm" />
        </SelectTrigger>
        <SelectContent className="w-72 max-w-(--available-width)">
          {onlyOwner && <p className="px-2 pt-1.5 pb-2 text-sm text-pretty">This is the only owner. Make someone else an owner first.</p>}
          {Object.entries(roles).map(([value, text]) => (
            <SelectItem key={value} value={value} disabled={onlyOwner && value !== role}>
              <span className="block font-medium">{value}</span>
              <span className="block text-xs text-pretty text-muted-foreground">{text}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <DropdownMenu>
        <DropdownMenuTrigger ref={menu} render={<Button variant="ghost" size="icon" className="size-8 text-muted-foreground @max-md:col-start-4 @max-md:row-start-1" aria-label={`Actions for ${title}`} />}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.75" />
            <circle cx="12" cy="12" r="1.75" />
            <circle cx="19" cy="12" r="1.75" />
          </svg>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {!agent && (
            <>
              <DropdownMenuItem render={<a href={`mailto:${email}`} />}>Send email</DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem variant="destructive" disabled={onlyOwner} onClick={onRemove}>
            {you ? "Leave workspace" : name ? "Remove from workspace" : "Cancel invite"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Stands in the place of someone who was just removed. The line at the bottom shows how long undo is there. */
export function RemovedRow({
  text,
  problem,
  onUndo,
  onGone,
  nextFocus,
}: {
  text: string;
  problem?: string;
  onUndo: () => void;
  onGone: () => void;
  /** Gets the focus when the time is over while the focus is still on Undo. */
  nextFocus: RefObject<HTMLElement | null>;
}) {
  const row = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const clock = useRef<Animation>(null);
  const gone = useRef(onGone);
  useEffect(() => {
    gone.current = onGone;
  });

  /** It never runs out while people point at it, or stand on it with the keyboard. */
  function check() {
    const isHeld = row.current?.matches(":hover") || undo.current?.matches(":focus-visible");
    if (isHeld) clock.current?.pause();
    else if (clock.current?.playState === "paused") clock.current.play();
  }

  useEffect(() => {
    // The line is the timer, so what people see is always true.
    const time = line.current!.animate({ transform: ["scaleX(1)", "scaleX(0)"] }, { duration: 8000, fill: "forwards" });
    time.onfinish = () => {
      if (document.activeElement === undo.current) nextFocus.current?.focus({ preventScroll: true });
      gone.current();
    };
    clock.current = time;
    // The button that was pressed is gone. Undo takes over the focus, but not from someone who is typing a search.
    if (!document.activeElement?.matches("input")) undo.current?.focus();
    check();
    return () => time.cancel();
  }, [nextFocus]);

  return (
    <div
      ref={row}
      onPointerEnter={check}
      onPointerLeave={check}
      onFocus={check}
      onBlur={check}
      className="relative flex min-h-12 items-center gap-3 pr-4 pl-4 text-sm transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-x-3 starting:opacity-0"
    >
      <p className="min-w-0 flex-1 text-muted-foreground wrap-anywhere">
        {text}{" "}
        {problem && (
          <span role="alert" className="text-destructive">
            {problem}
          </span>
        )}
      </p>
      <Button ref={undo} variant="secondary" size="sm" onClick={onUndo}>
        Undo
      </Button>
      <span ref={line} aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary motion-reduce:opacity-0" />
    </div>
  );
}
