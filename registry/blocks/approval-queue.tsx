"use client";

import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { ApprovalQueueItem, type QueueEffect, type QueueItem, type QueueRule } from "@/components/presets/approval-queue-item";
import { type QueueDecision, useUndoTime } from "@/components/presets/approval-queue-time";
import { UndoBar } from "@/components/presets/approval-queue-undo";
import { Button } from "@/components/presets/button";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface ActiveRule extends QueueRule {
  agent: string;
  /** The logo of the agent. */
  icon?: ReactNode;
}

export interface ApprovalQueueProps {
  /** Everything that waits, oldest first. New ones can come in at any time. Leave it out while you load. */
  items?: QueueItem[];
  /** Saves an answer when the time for undo is over. Only then the agent may go on. Throw an error when it did not work, and the item comes back. */
  onDecide: (decision: QueueDecision) => Promise<unknown>;
  /** What agents may do without asking. It stands under the queue. */
  rules?: ActiveRule[];
  /** Takes a rule away. Throw an error when it did not work. Without it, there is no Remove. */
  onRemoveRule?: (id: string) => Promise<unknown>;
  /** How long people can take an answer back, in milliseconds. */
  undoTime?: number;
  /** Shows gray shapes, also when items is missing. */
  loading?: boolean;
  className?: string;
}

/** What agents want to do, one after the other. An answer only goes out when the time for undo is over. */
export function ApprovalQueue({ items: given, onDecide, rules = [], onRemoveRule, undoTime = 7000, loading: isLoading = false, className }: ApprovalQueueProps) {
  const items = given ?? [];
  const loading = isLoading || !given;
  const root = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState(items[0]?.id);
  const [editing, setEditing] = useState(false);
  /** What people changed before they approved. It is still there after undo, and when it was not saved. */
  const [changed, setChanged] = useState<Record<string, QueueEffect>>({});
  /** The rule people chose for each item. */
  const [chosen, setChosen] = useState<Record<string, string | undefined>>({});
  const { waiting, sent, failed, held, send, add, takeBack, hold } = useUndoTime(onDecide, undoTime);
  const justAnswered = useRef(false);

  const listed = items.filter(({ id }) => !sent.some((one) => one.id === id));
  const left = listed.filter(({ id }) => !waiting.some(({ decision }) => decision.id === id));
  // The first one is open when nothing else is, also when the list was empty before.
  if (left.length > 0 && !left.some(({ id }) => id === openId)) setOpenId(left[0].id);

  function goTo(id: string | undefined) {
    if (id) setOpenId(id);
    setEditing(false);
    // The buttons people pressed are gone, so the focus moves to the next title, or to the page.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const title = id && root.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(id)}"] [data-title]`);
        (title || root.current)?.focus({ preventScroll: true });
        // When it is open, all of it comes into view.
        setTimeout(() => title && title.closest("li")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }), 320);
      }),
    );
  }

  function decide(id: string, answer: QueueDecision["answer"], draft?: QueueEffect) {
    const at = left.findIndex((item) => item.id === id);
    // The next one takes this place, so a second press by accident would answer it.
    if (at < 0 || justAnswered.current) return;
    justAnswered.current = true;
    setTimeout(() => (justAnswered.current = false), 400);
    if (draft) setChanged((all) => ({ ...all, [id]: draft }));
    const effect = answer === "approved" ? (draft ?? changed[id]) : undefined;
    const reason = answer === "refused" ? failed.find((one) => one.id === id)?.reason : undefined;
    const rule = answer === "approved" ? chosen[id] : undefined;
    add({ id, answer, ...(rule && { rule }), ...(effect && { effect }), ...(reason && { reason }) }, left[at].title);
    goTo((left[at + 1] ?? left[at - 1])?.id);
  }

  function undo() {
    if (waiting.length > 0) goTo(takeBack());
  }

  function handleKeyDown(event: KeyboardEvent) {
    const target = event.target as Element;
    if (event.nativeEvent.isComposing || event.repeat) return;
    if (editing && event.key === "Escape") return goTo(openId);
    if (editing && event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      return target.closest("form")?.requestSubmit();
    }
    if (event.metaKey || event.ctrlKey || event.altKey || target.matches("input, textarea")) return;
    const at = left.findIndex(({ id }) => id === openId);
    const item = left[at];
    const key = event.key.toLowerCase();
    if (key === "z") undo();
    else if (!item) return;
    else if (key === "arrowdown" || key === "j") goTo(left[Math.min(at + 1, left.length - 1)].id);
    else if (key === "arrowup" || key === "k") goTo(left[Math.max(at - 1, 0)].id);
    else if (key === "y" && !item.destructive) decide(item.id, "approved");
    else if (key === "n") decide(item.id, "refused");
    else if (key === "e" && !item.destructive) setEditing(true);
    else return;
    event.preventDefault();
  }

  const answers = [...sent, ...waiting.map(({ decision }) => decision)];
  const risky = left.filter(({ risk }) => risk?.level === "high").length;
  const approved = answers.filter(({ answer }) => answer === "approved").length;

  return (
    <section ref={root} data-slot="approval-queue" tabIndex={-1} aria-label="Approvals" onKeyDown={handleKeyDown} className={cn("@container mx-auto w-full max-w-2xl text-foreground outline-none", className)}>
      <header className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight">Waiting for you</h2>
        {!loading && left.length > 0 && <p className="text-sm text-muted-foreground tabular-nums">{left.length} left{risky > 0 && `, ${risky} with high risk`}</p>}
      </header>

      {loading ? (
        <div role="status" className="divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
          <span className="sr-only">Loading</span>
          {[45, 60, 38].map((width) => (
            <div key={width} className="flex h-12 items-center gap-3 px-4">
              <Skeleton className="size-7 rounded-sm" />
              <Skeleton className="h-3" style={{ width: `${width}%` }} />
            </div>
          ))}
        </div>
      ) : (
        <>
          {left.length === 0 && (
            <EmptyState
              art={null}
              title="Nothing waits for you"
              description={answers.length ? `You approved ${approved} and refused ${answers.length - approved}.` : "When an agent needs your word, it shows up here."}
              className="motion-safe:transition-opacity motion-safe:delay-150 motion-safe:duration-300 motion-safe:starting:opacity-0"
            />
          )}
          <ol className={cn("overflow-clip rounded-xl bg-card", left.length > 0 && "shadow-(--shadow-box)")}>
            {listed.map((item) => {
              const isOpen = item.id === openId;
              return (
                <ApprovalQueueItem
                  key={item.id}
                  item={changed[item.id] ? { ...item, effect: changed[item.id] } : item}
                  isOpen={isOpen}
                  gone={waiting.find(({ decision }) => decision.id === item.id)?.decision.answer}
                  failed={failed.some(({ id }) => id === item.id)}
                  editing={isOpen && editing}
                  onEditingChange={(on) => (on ? setEditing(true) : goTo(item.id))}
                  onOpen={() => {
                    if (!isOpen) setEditing(false);
                    setOpenId(item.id);
                  }}
                  rule={chosen[item.id]}
                  onRule={(rule) => setChosen((all) => ({ ...all, [item.id]: rule }))}
                  onApprove={(effect) => decide(item.id, "approved", effect)}
                  onRefuse={() => decide(item.id, "refused")}
                />
              );
            })}
          </ol>
        </>
      )}

      {!loading && rules.length > 0 && <Rules rules={rules} onRemove={onRemoveRule} />}
      <UndoBar
        waiting={waiting}
        time={undoTime}
        held={held}
        onHold={hold}
        onUndo={undo}
        onReason={(reason) => {
          const last = waiting.at(-1);
          hold(false);
          if (last) send({ ...last.decision, reason });
          goTo(left.some(({ id }) => id === openId) ? openId : undefined);
        }}
      />
    </section>
  );
}

/** What agents may do by themselves, so people can see it and take it back. */
function Rules({ rules, onRemove }: { rules: ActiveRule[]; onRemove?: (id: string) => Promise<unknown> }) {
  const title = useRef<HTMLHeadingElement>(null);
  const [busy, setBusy] = useState<string>();
  const [message, setMessage] = useState<{ text: string; failed: boolean }>();

  async function remove({ id, agent }: ActiveRule) {
    setBusy(id);
    setMessage(undefined);
    try {
      await onRemove?.(id);
      setMessage({ text: `Removed. ${agent} asks you again.`, failed: false });
      // The button is gone with its row.
      title.current?.focus({ preventScroll: true });
    } catch {
      setMessage({ text: "The rule was not removed. Try again.", failed: true });
    }
    setBusy(undefined);
  }

  return (
    <div className="mt-8 text-sm">
      <h3 ref={title} tabIndex={-1} className="font-semibold outline-none">
        Allowed without asking
      </h3>
      <ul className="mt-1 divide-y">
        {rules.map((rule) => (
          <li key={rule.id} className="flex min-h-10 items-center gap-3 py-1.5 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
            <span aria-hidden="true" className="size-4 shrink-0 [&_svg]:size-full">
              {rule.icon}
            </span>
            <span className="min-w-0 flex-1 text-pretty">
              {rule.label}
              <span className="text-muted-foreground"> · {rule.agent}</span>
            </span>
            {onRemove && (
              <Button variant="ghost" size="sm" loading={busy === rule.id} aria-label={`Remove the rule: ${rule.label}`} className="text-muted-foreground" onClick={() => remove(rule)}>
                Remove
              </Button>
            )}
          </li>
        ))}
      </ul>
      <p role="status" className={cn("mt-1 min-h-5 text-xs/5 text-muted-foreground", message?.failed && "text-destructive")}>
        {message?.text}
      </p>
    </div>
  );
}
