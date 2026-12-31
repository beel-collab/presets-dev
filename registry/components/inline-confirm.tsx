"use client";

import { type FocusEvent, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface InlineConfirmProps extends Omit<ButtonProps, "onClick" | "loading"> {
  /** Does it. Return a promise to show that it is working. When it fails, people can try again. */
  onConfirm: () => unknown;
  /** One short question that names the thing, such as "Delete the shop and its 214 orders?" */
  question: string;
  /** What the yes button does, as a verb: "Delete". */
  confirm: string;
  /** What the no button says, such as "Keep it". */
  cancel?: string;
  /** Shown in place of the question when it failed. */
  problem?: string;
  /** Shown for a moment when it is done. Leave it out when the thing goes away. */
  done?: string;
  /** "danger" for what is hard to undo. */
  tone?: "danger" | "default";
  /** Starts with the question open. */
  defaultOpen?: boolean;
}

type State = "idle" | "asking" | "working" | "failed" | "done";

/** A little outside the panel, so the focus ring of a button in it shows too. */
const whole = "inset(-6px round 14px)";
const motion = { duration: 220, easing: "cubic-bezier(0.2, 1, 0.3, 1)" };

/** A button that turns into its question and two answers, right where it is. */
export function InlineConfirm({
  onConfirm,
  question,
  confirm,
  cancel = "Cancel",
  problem = "That did not work.",
  done,
  tone = "danger",
  defaultOpen = false,
  variant = "outline",
  size = "default",
  className,
  ref,
  ...props
}: InlineConfirmProps) {
  const id = useId();
  const [state, setState] = useState<State>(defaultOpen ? "asking" : "idle");
  const trigger = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => trigger.current!, []);
  const panel = useRef<HTMLDivElement>(null);
  const safe = useRef<HTMLButtonElement>(null);
  const opened = useRef(0);
  // Where the button was, and the part of the panel that lies on it.
  const from = useRef<DOMRect>(null);
  const small = useRef("");
  const focusBack = useRef(false);
  const open = state !== "idle" && state !== "done";
  const canClose = state === "asking" || state === "failed";

  const move = (frames: string[]) =>
    matchMedia("(prefers-reduced-motion: reduce)").matches ? undefined : panel.current?.animate({ clipPath: frames }, { ...motion, fill: "forwards" });

  useLayoutEffect(() => {
    if (!open) {
      if (focusBack.current) trigger.current?.focus();
      focusBack.current = false;
      return;
    }
    if (!from.current || !panel.current) return;
    const [button, box] = [from.current, panel.current.getBoundingClientRect()];
    // It went to a line of its own. Then there is nothing to grow from.
    const apart = button.bottom <= box.top || button.top >= box.bottom || button.right <= box.left || button.left >= box.right;
    const sides = [button.top - box.top, box.right - button.right, box.bottom - button.bottom, button.left - box.left];
    small.current = apart ? "" : `inset(${sides.map((side) => `${Math.max(side, 0)}px`).join(" ")} round 10px)`;
    if (small.current) move([small.current, whole]);
    safe.current?.focus({ preventScroll: true });
  }, [open]);

  function close(focus: boolean) {
    const end = () => {
      focusBack.current = focus;
      setState("idle");
    };
    const animation = small.current ? move([whole, small.current]) : undefined;
    if (animation) animation.onfinish = end;
    else end();
  }

  useEffect(() => {
    if (!canClose) return;
    const outside = (event: PointerEvent) => !panel.current?.contains(event.target as Node) && close(false);
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  });

  useEffect(() => {
    if (state !== "done") return;
    const timer = setTimeout(() => setState("idle"), 3000);
    return () => clearTimeout(timer);
  }, [state]);

  async function run() {
    // The second click of a double click lands here. It is not an answer.
    if (state === "asking" && performance.now() - opened.current < 400) return;
    setState("working");
    try {
      await onConfirm();
      focusBack.current = Boolean(panel.current?.contains(document.activeElement));
      setState(done ? "done" : "idle");
    } catch {
      setState("failed");
    }
  }

  const answer = cn("px-3", size === "sm" ? "h-6.5" : size === "lg" ? "h-9" : "h-7");

  return (
    <>
      {!open && (
        <Button
          data-slot="inline-confirm"
          variant={variant}
          size={size}
          {...props}
          ref={trigger}
          className={cn(state === "done" && "pointer-events-none", className)}
          onClick={(event) => {
            if (state === "done") return;
            from.current = event.currentTarget.getBoundingClientRect();
            opened.current = performance.now();
            setState("asking");
          }}
        >
          {state === "done" ? (
            <>
              <svg viewBox="0 0 24 24" className="text-success" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5 10 17.5 19.5 7" />
              </svg>
              {done}
            </>
          ) : (
            props.children
          )}
        </Button>
      )}
      {open && (
        <div
          ref={panel}
          data-slot="inline-confirm"
          role="group"
          aria-labelledby={`${id}-question`}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !canClose) return;
            event.stopPropagation();
            close(true);
          }}
          onBlur={(event: FocusEvent<HTMLDivElement>) => {
            if (canClose && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close(false);
          }}
          className="inline-flex max-w-full flex-wrap items-center justify-end gap-x-1 gap-y-1 rounded-[min(var(--radius-button),1.375rem)] border bg-popover shadow-sm p-0.75 text-sm text-popover-foreground"
        >
          <span id={`${id}-question`} role={state === "failed" ? "alert" : undefined} className={cn("min-w-0 flex-auto px-3 py-1 font-medium text-pretty", state === "failed" && "text-destructive")}>
            {state === "failed" ? problem : question}
          </span>
          <span className="flex gap-1">
            <Button ref={safe} variant="ghost" size="sm" className={answer} disabled={state === "working"} onClick={() => close(true)}>
              {cancel}
            </Button>
            <Button variant={tone === "danger" ? "destructive" : "default"} size="sm" className={answer} loading={state === "working"} onClick={run}>
              {state === "failed" ? "Try again" : confirm}
            </Button>
          </span>
        </div>
      )}
      <span role="status" className="sr-only">
        {state === "done" && done}
      </span>
    </>
  );
}
