"use client";

import { type ReactNode, useState } from "react";
import { ApprovalChanges, type ApprovalChange } from "@/components/presets/approval";
import { Button, type ButtonProps } from "@/components/presets/button";
import { CodeDiff } from "@/components/presets/code-diff";
import { Input } from "@/components/presets/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

/** Exactly what will happen. People can change it before they approve. */
export type QueueEffect =
  | { kind: "message"; to: string; subject?: string; text: string }
  /** Values from old to new. */
  | { kind: "values"; changes: ApprovalChange[] }
  | { kind: "code"; file: string; before: string; after: string };

/** What the agent may do by itself the next time. */
export interface QueueRule {
  id: string;
  /** What is allowed, such as "Send replies about refunds up to $100". */
  label: string;
}

export interface QueueRisk {
  level: "low" | "medium" | "high";
  /** Why, in a few short sentences: who sees it, what it costs, whether it can be undone. */
  reasons: string[];
}

export interface QueueItem {
  id: string;
  /** What the agent wants to do, such as "Send a reply to Paige Nash". */
  title: string;
  /** Which agent asks. */
  agent: string;
  /** The logo of the agent. */
  icon?: ReactNode;
  /** Why it wants to do this, in one or two sentences. */
  why?: string;
  effect: QueueEffect;
  /** What the approve button says, such as "Send reply". */
  approveLabel?: string;
  /** It cannot be undone later. It has no key, so nobody approves it by accident. */
  destructive?: boolean;
  /** How much can go wrong. */
  risk?: QueueRisk;
  /** What people can allow for the next time. Leave it out for things that always need a person. */
  rules?: QueueRule[];
}

export interface ApprovalQueueItemProps {
  item: QueueItem;
  isOpen: boolean;
  /** Where it went. It stays for the time of undo, folded away. */
  gone?: "approved" | "refused";
  /** The answer could not be saved. */
  failed?: boolean;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
  onOpen: () => void;
  /** The id of the chosen rule. */
  rule?: string;
  onRule: (rule?: string) => void;
  onApprove: (effect?: QueueEffect) => void;
  onRefuse: () => void;
}

export function ApprovalQueueItem({ item, isOpen, gone, failed, editing, onEditingChange, onOpen, rule, onRule, onApprove, onRefuse }: ApprovalQueueItemProps) {
  const { title, agent, icon, why, effect, approveLabel = "Approve", destructive, risk, rules = [] } = item;
  const [draft, setDraft] = useState(effect);
  const [wasEditing, setWasEditing] = useState(editing);
  if (wasEditing !== editing) {
    setWasEditing(editing);
    if (editing) setDraft(effect);
  }

  // Closed ones are only drawn after they were open once, so a long queue stays quick.
  const [seen, setSeen] = useState(isOpen);
  if (isOpen && !seen) setSeen(true);

  return (
    <li
      data-item={item.id}
      inert={Boolean(gone)}
      className={cn(
        "grid scroll-mt-4 scroll-mb-24 transition-[grid-template-rows,opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        gone ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] not-first:border-t",
        // It leaves to the side of its button.
        gone === "approved" && "-translate-x-8",
        gone === "refused" && "translate-x-8",
      )}
    >
      <div className="min-h-0 min-w-0 overflow-hidden">
        <button
          type="button"
          data-title
          aria-expanded={isOpen}
          onClick={onOpen}
          className={cn(
            "flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-start text-sm leading-5 outline-ring transition-[background-color,padding] duration-300 focus-visible:outline-2 focus-visible:-outline-offset-3 motion-reduce:transition-none",
            isOpen ? "pt-4 pb-1.5" : "hover:bg-accent",
          )}
        >
          <span className={"grid size-7 shrink-0 place-items-center rounded-md bg-secondary text-muted-foreground"}>
            <Icon path={icons[destructive ? "danger" : effect.kind]} />
          </span>
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 pt-1">
            <span className={cn("min-w-0 wrap-anywhere", isOpen && "font-semibold", failed && !isOpen && "text-destructive")}>
              {title}
              {failed && !isOpen && <span className="sr-only">, not saved</span>}
            </span>
            <span className="flex items-center gap-4 text-xs whitespace-nowrap text-muted-foreground">
              {risk && <RiskMark level={risk.level} />}
              <span className="[&_svg]:me-1.5 [&_svg]:inline [&_svg]:size-3.5 [&_svg]:align-[-0.1875em] @xl:min-w-24">
                {icon}
                {agent}
              </span>
            </span>
          </span>
        </button>

        <div
          inert={!isOpen}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 min-w-0 overflow-hidden">
            {seen && (
              <form
                className="flex flex-col gap-4 px-4 pb-4 text-sm @lg:pl-14"
                onSubmit={(event) => {
                  event.preventDefault();
                  onApprove(editing ? draft : undefined);
                }}
              >
                {why && <p className="max-w-prose text-pretty text-muted-foreground @max-lg:ps-10 @max-lg:pt-1">{why}</p>}
                {editing ? <EditEffect effect={draft} onChange={setDraft} /> : <ShowEffect effect={effect} />}
                {risk && risk.reasons.length > 0 && (
                  <div>
                    <p className="font-medium">{risk.level === "low" ? "Why it is safe" : "What to look at"}</p>
                    <ul className="mt-1 space-y-0.5 text-muted-foreground">
                      {risk.reasons.map((reason) => (
                        <li key={reason} className="flex gap-2 text-pretty before:mt-2.25 before:size-1 before:shrink-0 before:rounded-full before:bg-current">
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {rules.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t pt-4">
                    <span id={`rule-${item.id}`} className="font-medium">
                      Next time
                    </span>
                    <Select items={[{ value: ask, label: "Ask me again" }, ...rules.map(({ id, label }) => ({ value: id, label }))]} value={rule ?? ask} onValueChange={(next) => onRule(!next || next === ask ? undefined : next)}>
                      <SelectTrigger aria-labelledby={`rule-${item.id}`} className="h-8 min-w-0 flex-1 basis-56 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ask}>Ask me again</SelectItem>
                        {rules.map(({ id, label }) => (
                          <SelectItem key={id} value={id}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {failed && (
                  <p role="alert" className="text-destructive">
                    Your answer was not saved. Try again.
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <KeyButton type="submit" variant={destructive ? "destructive" : "default"} shortcut={editing ? undefined : destructive ? undefined : "Y"}>
                    {approveLabel}
                  </KeyButton>
                  {editing ? (
                    <KeyButton variant="secondary" onClick={() => onEditingChange(false)}>
                      Cancel
                    </KeyButton>
                  ) : (
                    <>
                      {!destructive && (
                        <KeyButton data-change variant="secondary" shortcut="E" onClick={() => onEditingChange(true)}>
                          Change
                        </KeyButton>
                      )}
                      <KeyButton variant="secondary" shortcut="N" className="ms-auto" onClick={onRefuse}>
                        Refuse
                      </KeyButton>
                    </>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

function ShowEffect({ effect }: { effect: QueueEffect }) {
  if (effect.kind === "values") return <ApprovalChanges changes={effect.changes} />;
  if (effect.kind === "code") return <CodeDiff file={effect.file} before={effect.before} after={effect.after} defaultView="unified" />;
  return (
    <div className="rounded-lg bg-secondary/60">
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 border-b px-4 py-3">
        <dt className="text-muted-foreground">To</dt>
        <dd className="wrap-anywhere">{effect.to}</dd>
        {effect.subject && (
          <>
            <dt className="text-muted-foreground">Subject</dt>
            <dd className="wrap-anywhere">{effect.subject}</dd>
          </>
        )}
      </dl>
      <p
        // Focusable, so people can scroll it with the keyboard.
        tabIndex={0}
        role="region"
        aria-label="Message"
        className="max-h-80 overflow-y-auto rounded-lg px-4 py-3 leading-6 wrap-anywhere whitespace-pre-line outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        {effect.text}
      </p>
    </div>
  );
}

function EditEffect({ effect, onChange }: { effect: QueueEffect; onChange: (effect: QueueEffect) => void }) {
  if (effect.kind === "code")
    return <Textarea autoFocus aria-label={`New text of ${effect.file}`} spellCheck={false} value={effect.after} onChange={(event) => onChange({ ...effect, after: event.target.value })} className="font-mono sm:text-xs/5" />;
  if (effect.kind === "message")
    return (
      <div className="grid gap-2">
        {effect.subject !== undefined && <Input aria-label="Subject" value={effect.subject} onValueChange={(subject) => onChange({ ...effect, subject })} className="px-3.5" />}
        <Textarea autoFocus aria-label="Message" value={effect.text} onChange={(event) => onChange({ ...effect, text: event.target.value })} className="px-3.5 py-3 leading-6" />
      </div>
    );
  return (
    <div className="grid gap-2">
      {effect.changes.map((change, index) => (
        <label key={change.label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-center gap-3">
          <span className="text-muted-foreground wrap-anywhere">{change.label}</span>
          <Input
            autoFocus={index === 0}
            value={change.after ?? ""}
            onValueChange={(after) => onChange({ ...effect, changes: effect.changes.map((one, at) => (at === index ? { ...one, after } : one)) })}
          />
        </label>
      ))}
    </div>
  );
}

/** A button that shows its key. Screens without a mouse do not show it. */
function KeyButton({ shortcut, className, children, ...props }: { shortcut?: string; children: ReactNode } & ButtonProps) {
  return (
    <Button type="button" size="sm" aria-keyshortcuts={shortcut} {...props} className={cn("pointer-coarse:h-10", className)}>
      {children}
      {shortcut && (
        <kbd aria-hidden="true" className="rounded-[4px] border border-current/35 px-1 font-sans text-[0.6875rem] leading-4 [@media(hover:none)]:hidden">
          {shortcut}
        </kbd>
      )}
    </Button>
  );
}

/** Stands for no rule in the list. */
const ask = "ask-again";

const risks = {
  low: { name: "Low risk", bars: 1, tone: "" },
  medium: { name: "Medium risk", bars: 2, tone: "text-orange-ink" },
  high: { name: "High risk", bars: 3, tone: "text-destructive" },
};

/** One to three bars, so the level does not depend on the color. */
function RiskMark({ level }: { level: QueueRisk["level"] }) {
  const { name, bars, tone } = risks[level];
  return (
    <span className={cn("flex items-center gap-1.5", tone)}>
      <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true">
        {[0, 1, 2].map((bar) => (
          <rect key={bar} x={bar * 4.25} y={8 - bar * 3.5} width="3" height={4 + bar * 3.5} rx="1" opacity={bar < bars ? 1 : 0.25} />
        ))}
      </svg>
      {name}
    </span>
  );
}

const icons = {
  message: "M3 6h18v12H3zM3.5 6.5 12 13l8.5-6.5",
  values: "M4 8h13m-4-4 4 4-4 4M20 16H7m4-4-4 4 4 4",
  code: "m8 7-5 5 5 5M16 7l5 5-5 5",
  danger: "M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
};

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
      <path d={path} />
    </svg>
  );
}
