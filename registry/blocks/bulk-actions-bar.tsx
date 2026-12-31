"use client";

import { type ReactNode, useEffect, useRef } from "react";
import type { ActionId } from "@/components/presets/bulk-actions-server";
import { Button } from "@/components/presets/button";
import { Progress } from "@/components/presets/progress";
import { cn } from "@/lib/utils";

const write = new Intl.NumberFormat("en-US").format;
export const orders = (count: number) => `${write(count)} ${count === 1 ? "order" : "orders"}`;

interface Action {
  label: string;
  doing: string;
  /** Goes on after the number: "1,228 orders shipped". */
  done: string;
  failed: string;
  /** Takes something away, so it is red and stands a little apart. */
  isDanger?: boolean;
  /** Ask first only when Undo cannot bring it back. */
  ask?: { title: (count: number) => string; yes: string };
}

// The three things people can do here. Replace them with your own, together with ActionId.
export const actions: Record<ActionId, Action> = {
  ship: { label: "Ship", doing: "Shipping", done: "shipped", failed: "could not be shipped" },
  receipt: {
    label: "Send receipts",
    doing: "Sending receipts",
    done: "got a receipt",
    failed: "got no receipt",
    ask: { title: (count) => `Email a receipt for ${orders(count)}? You cannot take emails back.`, yes: "Send receipts" },
  },
  cancel: { label: "Cancel orders", doing: "Canceling", done: "canceled", failed: "could not be canceled", isDanger: true },
};

export type Phase =
  | { type: "select" }
  | { type: "ask"; action: ActionId }
  | { type: "running"; label: string; done: number; of: number; canStop: boolean; stopping?: boolean }
  | { type: "result"; text: string; problem?: string; isError?: boolean; failedIds: string[]; undo?: { id: string; count: number } };

export interface BulkActionsBarProps {
  phase: Phase;
  count: number;
  total: number;
  isAll: boolean;
  /** Whether every row on this page is selected and there are more on other pages. */
  canSelectAll: boolean;
  onSelectAll: () => void;
  onChoose: (action: ActionId) => void;
  onConfirm: (action: ActionId) => void;
  onBack: () => void;
  onStop: () => void;
  onUndo: (id: string, count: number) => void;
  onShowFailed: (ids: string[]) => void;
  onClose: () => void;
}

/** One place for the whole job: what is selected, how far it is, and what came out of it. */
export function BulkActionsBar({ phase, count, total, isAll, canSelectAll, ...on }: BulkActionsBarProps) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef(phase.type);
  const isInside = useRef(false);

  useEffect(() => {
    if (last.current === phase.type) return;
    last.current = phase.type;
    // The button that was pressed is gone, so the focus goes to what took its place.
    if (isInside.current) (box.current?.querySelector<HTMLElement>("[data-first]") ?? box.current?.querySelector("button"))?.focus();
  }, [phase.type]);

  return (
    <div
      ref={box}
      onFocus={() => (isInside.current = true)}
      onBlur={() => (isInside.current = false)}
      className={cn(
        "flex size-full flex-col justify-center gap-x-4 gap-y-2 px-4 transition-colors duration-200 [--secondary:color-mix(in_oklab,var(--foreground)_9%,transparent)] motion-reduce:transition-none @2xl:flex-row @2xl:items-center @2xl:justify-between",
        phase.type !== "result" ? "bg-muted" : phase.isError || phase.problem ? "bg-red-soft/70" : "bg-green-soft/70",
      )}
    >
      {phase.type === "select" && (
        <>
          <Words>
            <span className="font-semibold">
              {isAll && count === total && "All "}
              {write(count)} selected
            </span>
            {canSelectAll && <Link onClick={on.onSelectAll}>Select all {write(total)}</Link>}
          </Words>
          <Buttons onClose={on.onClose} closeLabel="Clear the selection">
            {(Object.keys(actions) as ActionId[]).map((action, index) => (
              <Button key={action} data-first={index === 0 || undefined} size="sm" variant={index === 0 ? "default" : "secondary"} className={actions[action].isDanger ? "text-red-ink @2xl:mx-2" : undefined} onClick={() => on.onChoose(action)}>
                {actions[action].label}
              </Button>
            ))}
          </Buttons>
        </>
      )}

      {phase.type === "ask" && (
        <>
          <Words>{actions[phase.action].ask?.title(count)}</Words>
          <Buttons>
            <Button size="sm" variant="secondary" onClick={on.onBack}>
              Go back
            </Button>
            <Button size="sm" onClick={() => on.onConfirm(phase.action)}>
              {actions[phase.action].ask?.yes}
            </Button>
          </Buttons>
        </>
      )}

      {phase.type === "running" && (
        <div className="flex w-full items-center gap-5">
          <Progress label={phase.label} value={phase.done} max={phase.of} valueText={`${write(phase.done)} of ${write(phase.of)}`} done={write(phase.of)} className="flex-1" />
          {phase.canStop && (
            <Button size="sm" variant="secondary" disabled={phase.stopping} focusableWhenDisabled onClick={on.onStop}>
              {phase.stopping ? "Stopping" : "Stop"}
            </Button>
          )}
        </div>
      )}

      {phase.type === "result" && (
        <>
          <Words>
            <span className={cn("font-semibold", phase.isError && "text-red-ink")}>{phase.text}</span>
            {phase.problem && <span className="text-red-ink">{phase.problem}</span>}
          </Words>
          <Buttons onClose={on.onClose} closeLabel="Close">
            {phase.failedIds.length > 0 && (
              <Button size="sm" data-first="" onClick={() => on.onShowFailed(phase.failedIds)}>
                {phase.failedIds.length === 1 ? "Show it" : `Show these ${write(phase.failedIds.length)}`}
              </Button>
            )}
            {phase.undo && (
              <Button size="sm" variant="secondary" onClick={() => phase.undo && on.onUndo(phase.undo.id, phase.undo.count)}>
                Undo
              </Button>
            )}
          </Buttons>
        </>
      )}
      <span role="status" className="sr-only">
        {phase.type === "result" && `${phase.text}. ${phase.problem ?? ""}`}
      </span>
    </div>
  );
}

function Words({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5 pr-10 text-sm text-pretty tabular-nums @2xl:pr-0">{children}</div>;
}

interface ButtonsProps {
  children: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
}

function Buttons({ children, onClose, closeLabel }: ButtonsProps) {
  return (
    <div className="flex shrink-0 gap-2 @max-2xl:-mx-4 @max-2xl:py-0.5 @max-2xl:overflow-x-auto @max-2xl:px-4 @max-2xl:[scrollbar-width:none]">
      {children}
      {onClose && (
        <Button size="icon" variant="ghost" aria-label={closeLabel} onClick={onClose} className="size-8 text-foreground/75 @max-2xl:absolute @max-2xl:top-2.5 @max-2xl:right-2.5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Button>
      )}
    </div>
  );
}

export function Link({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative cursor-pointer rounded-sm underline decoration-foreground/30 underline-offset-4 outline-ring after:absolute after:-inset-1.5 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {children}
    </button>
  );
}
