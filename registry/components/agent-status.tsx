"use client";

import { type ComponentProps, useEffect, useImperativeHandle, useRef, useState } from "react";
import { type AgentState, Elapsed, RollText, StateIcon, stateNames } from "@/components/presets/agent-state";
import { cn } from "@/lib/utils";

export interface AgentStatusProps extends Omit<ComponentProps<"div">, "children"> {
  state: AgentState;
  /** What it works on, such as "Reading 14 files". By default the name of the state. */
  label?: string;
  /** When it started and ended, in milliseconds, as Date.now() gives it. */
  startedAt?: number;
  endedAt?: number;
  /** Shows a stop button while it works or waits. */
  onStop?: () => void;
  /** One button, such as "Review" while it waits for a person. */
  action?: { label: string; onClick: () => void };
  locale?: string;
}

export function AgentStatus({ state, label, startedAt, endedAt, onStop, action, locale, className, ref, ...props }: AgentStatusProps) {
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const hadFocus = useRef(false);
  const [stopping, setStopping] = useState(false);
  const [before, setBefore] = useState(state);
  if (before !== state) {
    setBefore(state);
    setStopping(false);
  }

  useSmoothWidth(root);

  // When the button that was pressed goes away, the focus stays on the pill.
  useEffect(() => {
    if (hadFocus.current && document.activeElement === document.body) root.current?.focus();
  }, [state]);

  const text = stopping ? "Stopping" : (label ?? stateNames[state]);
  const canStop = onStop && (state === "running" || state === "asking");

  return (
    <div
      ref={root}
      data-slot="agent-status"
      data-state={state}
      role="group"
      aria-label="Agent status"
      tabIndex={-1}
      onFocus={() => (hadFocus.current = true)}
      onBlur={() => (hadFocus.current = false)}
      className={cn("relative isolate flex h-10 w-fit max-w-full min-w-0 rounded-full text-sm text-card-foreground outline-ring focus-visible:outline-2", className)}
      {...props}
    >
      <span aria-hidden="true" data-part="shape" className="absolute inset-0 -z-1 rounded-full border bg-card shadow-md" />
      <span data-part="content" className="flex min-w-0 items-center gap-2 pr-2 pl-3">
        <StateIcon state={state} />
        <RollText text={text} working={state === "running" && !stopping} />
        <span data-part="end" className="flex shrink-0 items-center gap-1.5">
          {(endedAt !== undefined || state === "running") && (
            <Elapsed startedAt={startedAt} endedAt={endedAt} locale={locale} className="text-xs text-muted-foreground" />
          )}
          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className="ml-0.5 h-6 cursor-pointer rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground outline-ring transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {action.label}
            </button>
          )}
          {canStop ? (
            <button
              type="button"
              aria-label="Stop"
              aria-disabled={stopping || undefined}
              onClick={() => {
                if (stopping) return;
                setStopping(true);
                onStop();
              }}
              className="grid size-6 cursor-pointer place-items-center rounded-full bg-secondary text-secondary-foreground outline-ring transition-[background-color,scale] hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] focus-visible:outline-2 active:scale-90 aria-disabled:cursor-default aria-disabled:opacity-50 motion-reduce:transition-none"
            >
              <svg className="size-2.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="4" />
              </svg>
            </button>
          ) : (
            !action && <span className="w-1" />
          )}
        </span>
      </span>
      {/* Only a new state is said out loud, not every new label and second. */}
      <span role="status" className="sr-only">
        {state === "running" || !label ? stateNames[state] : state === "skipped" ? label : `${stateNames[state]}: ${label}`}
      </span>
    </div>
  );
}

const move = { duration: 350, easing: "cubic-bezier(0.16,1,0.3,1)" };

/**
 * The pill takes its new size at once, so the page around it moves at most one time. Then only its drawing
 * goes from the old width to the new one: the shape grows, and the end of the pill rides along with its edge.
 */
function useSmoothWidth(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = root.current;
    const [shape, content, end] = ["shape", "content", "end"].map((name) => element?.querySelector<HTMLElement>(`[data-part=${name}]`));
    if (!element || !shape || !content || !end) return;
    let last: { width: number; left: number } | undefined;

    const observer = new ResizeObserver(() => {
      const now = { width: element.offsetWidth, left: element.offsetLeft };
      // It may still be on its way from the change before. Then it goes on from where it is.
      const from = last && { width: shape.getAnimations().length ? shape.offsetWidth : last.width, left: last.left };
      last = now;
      if (!from || Math.abs(from.width - now.width) < 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const grown = now.width - from.width;
      for (const animation of element.getAnimations({ subtree: true })) if (animation.id === "smooth-width") animation.cancel();
      const options = { ...move, id: "smooth-width" };
      element.animate({ translate: [`${from.left - now.left}px`, "0px"] }, options);
      shape.animate({ width: [`${from.width}px`, `${now.width}px`], right: ["auto", "auto"] }, options);
      end.animate({ translate: [`${-grown}px`, "0px"] }, options);
      if (grown > 0) content.animate({ clipPath: [`inset(0 ${grown}px 0 0)`, "inset(0 0 0 0)"] }, options);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [root]);
}
