"use client";

import { type FocusEvent, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface ConfirmButtonProps extends Omit<ButtonProps, "onClick" | "loading"> {
  /** Does it. Return a promise to show that it is working. When it fails, people can try again. */
  onConfirm: () => unknown;
  /** Brings it back. Shows an Undo button when it is done. */
  onUndo?: () => unknown;
  /** One word, used on both buttons and in the question. */
  action?: string;
  /** Shown when it is done. */
  done?: string;
  /** Shown when it failed. */
  problem?: string;
  /** The side that stays in place. The question grows from there over its neighbors. */
  align?: "start" | "end";
}

type State = "idle" | "asking" | "working" | "failed" | "done" | "undoing" | "undo-failed";

/** A button that asks in its own place. The rest of the row never moves. */
export function ConfirmButton({
  onConfirm,
  onUndo,
  action = "Delete",
  done = "Deleted",
  problem = "Not deleted",
  align = "end",
  variant = "secondary",
  size = "sm",
  className,
  children = action,
  "aria-label": label,
  ref,
  ...props
}: ConfirmButtonProps) {
  const [state, setState] = useState<State>("idle");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => trigger.current!, []);
  const panel = useRef<HTMLDivElement>(null);
  const safe = useRef<HTMLButtonElement>(null);
  const opened = useRef(0);
  const leaving = useRef(false);
  const before = useRef<{ state: State; width: number }>({ state: "idle", width: 0 });

  // Moves focus along, because the pressed button is gone, and grows the panel from its last width.
  useLayoutEffect(() => {
    const last = before.current;
    const width = (panel.current ?? root.current)?.offsetWidth ?? 0;
    before.current = { state, width };
    if (last.state === state) return;

    const focused = document.activeElement;
    const mayMove = !focused || focused === document.body || root.current?.contains(focused);
    if (mayMove && state === "idle" && !leaving.current) trigger.current?.focus();
    leaving.current = false;
    if (mayMove && (state === "asking" || state === "done")) (safe.current ?? panel.current)?.focus();

    if (!panel.current || width <= last.width || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Ends 24 pixels outside the panel, so the fade next to it shows too.
    const edge = (side: number) => (align === "end" ? `inset(0 0 0 ${side}px)` : `inset(0 ${side}px 0 0)`);
    panel.current.animate(
      { clipPath: [edge(width - last.width), edge(-24)] },
      { duration: 220, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
  }, [state, align]);

  const canCancel = state === "asking" || state === "failed";
  useEffect(() => {
    if (!canCancel) return;
    const outside = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setState("idle");
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [canCancel]);

  async function run(task: () => unknown, working: State, next: State, failed: State) {
    // The second click of a double click lands here. It is not an answer.
    if (state === "asking" && performance.now() - opened.current < 400) {
      safe.current?.focus();
      return;
    }
    setState(working);
    try {
      await task();
      setState(next);
    } catch {
      setState(failed);
    }
  }
  const confirm = () => run(onConfirm, "working", "done", "failed");
  const undo = () => onUndo && run(onUndo, "undoing", "idle", "undo-failed");

  const small = "h-7 px-2.5";
  const finished = state === "done" || state === "undoing" || state === "undo-failed";
  const name = label ?? action;

  return (
    <div
      ref={root}
      data-slot="confirm-button"
      data-state={state}
      className="relative inline-flex w-fit shrink-0"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !canCancel) return;
        event.stopPropagation();
        setState("idle");
      }}
      onBlur={(event: FocusEvent) => {
        if (!canCancel || !event.relatedTarget || root.current?.contains(event.relatedTarget)) return;
        // Focus is on its way to something else, so it must not come back to the button.
        leaving.current = true;
        setState("idle");
      }}
    >
      <Button
        variant={variant}
        size={size}
        aria-label={label}
        {...props}
        ref={trigger}
        className={cn(className, state !== "idle" && "invisible")}
        onClick={() => {
          opened.current = performance.now();
          setState("asking");
        }}
      >
        {children}
      </Button>
      {state !== "idle" && (
        <div
          ref={panel}
          role="group"
          aria-label={finished ? done : `${name}?`}
          tabIndex={-1}
          className={cn(
            "absolute inset-y-0 z-10 flex min-w-full items-center justify-between gap-1 rounded-(--radius-button) border bg-popover shadow-sm px-0.75 text-xs font-medium whitespace-nowrap text-popover-foreground outline-ring focus-visible:outline-2",
            // Text next to it fades out instead of being cut off.
            !finished && "before:pointer-events-none before:absolute before:-inset-y-px before:w-6 before:from-card",
            !finished && (align === "end" ? "before:right-[calc(100%+1px)] before:bg-linear-to-l" : "before:left-[calc(100%+1px)] before:bg-linear-to-r"),
            align === "end" ? "right-0" : "left-0",
          )}
        >
          {/* On a phone the two answers are enough: they take the place of the button, and the name of the thing stays free. */}
          <span className={cn("px-2", (state === "asking" || state === "working") && "pr-3 font-normal text-muted-foreground max-sm:hidden")}>{state === "failed" ? problem : state === "undo-failed" ? "Not undone" : finished ? done : `${action}?`}</span>
          {!finished && (
            <>
              <Button ref={safe} variant="ghost" size="sm" className={small} disabled={state === "working"} onClick={() => setState("idle")}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" className={small} loading={state === "working"} onClick={confirm}>
                {state === "failed" ? "Try again" : action}
              </Button>
            </>
          )}
          {finished && onUndo && (
            <Button ref={safe} variant="ghost" size="sm" className={small} loading={state === "undoing"} onClick={undo}>
              {state === "undo-failed" ? "Try again" : "Undo"}
            </Button>
          )}
        </div>
      )}
      <span role="status" className="sr-only">
        {state === "done" ? done : state === "failed" ? problem : state === "undo-failed" ? "Not undone" : ""}
      </span>
    </div>
  );
}
