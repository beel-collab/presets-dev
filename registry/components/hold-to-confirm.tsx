"use client";

import { type KeyboardEvent, type PointerEvent, type ReactNode, useId, useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface HoldToConfirmProps extends Omit<ButtonProps, "variant" | "onClick" | "loading"> {
  /** What it does, such as "Delete workspace". The button says "Hold to delete workspace". */
  action: string;
  /** Does it. Return a promise to show that it is working. Throw an Error with a readable message when it fails. */
  onConfirm: () => unknown;
  /** What happens, for people who press once instead of holding. */
  description?: ReactNode;
  /** The words on the button when it is done. */
  done?: string;
  /** How long to hold, in milliseconds. */
  duration?: number;
  variant?: "destructive" | "default";
}

// A release within this time is a press, not a hold.
const pressTime = 300;
const empty = "inset(0 100% 0 0)";

/** Holding does it at once. Pressing once asks first, for people who cannot hold or do not know they should. */
export function HoldToConfirm({
  action,
  onConfirm,
  description,
  done = "Done",
  duration = 1200,
  variant = "destructive",
  disabled,
  className,
  children = `Hold to ${action.charAt(0).toLowerCase()}${action.slice(1)}`,
  ...props
}: HoldToConfirmProps) {
  const [state, setState] = useState<"idle" | "working" | "done">("idle");
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState("");
  const button = useRef<HTMLElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const hold = useRef<Animation>(null);
  // When the current hold started, or null.
  const since = useRef<number>(null);
  const skipClick = useRef(false);
  const id = useId();

  async function confirm() {
    setAsking(false);
    setState("working");
    try {
      await onConfirm();
      setState("done");
    } catch (error) {
      hold.current?.cancel();
      setState("idle");
      setProblem((error instanceof Error && error.message) || "Please try again.");
      setAsking(true);
    }
  }

  function start(element: HTMLElement) {
    button.current = element;
    since.current = performance.now();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (hold.current?.playState !== "running") {
      hold.current = fill.current!.animate(
        { clipPath: [empty, "inset(0)"] },
        // With reduced motion the fill grows in four steps. It still has to show how long is left.
        { duration, fill: "both", easing: still ? "steps(4)" : "linear" },
      );
      hold.current.onfinish = (event) => {
        if ((event.currentTarget as Animation).playbackRate < 0 || since.current === null) return;
        since.current = null;
        skipClick.current = true;
        navigator.vibrate?.(15);
        confirm();
      };
    }
    // Pressing again while the fill runs back picks it up where it is.
    hold.current.playbackRate = 1;
  }

  /** Returns whether it was only a short press. */
  function stop() {
    if (since.current === null || !hold.current) return false;
    const short = performance.now() - since.current < pressTime;
    since.current = null;
    hold.current.playbackRate = matchMedia("(prefers-reduced-motion: reduce)").matches ? -1000 : -5;
    return short;
  }

  function move(event: PointerEvent<HTMLElement>) {
    if (since.current === null || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const away = Math.max(box.left - event.clientX, event.clientX - box.right, box.top - event.clientY, event.clientY - box.bottom);
    if (away > 16) leave();
  }

  function leave() {
    skipClick.current = true;
    stop();
  }

  function ask() {
    setProblem("");
    setAsking(true);
  }

  function keyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat && since.current === null) start(event.currentTarget);
  }

  function keyUp(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (stop()) ask();
  }

  const face =
    state === "working" ? (
      <svg viewBox="0 0 24 24" className="animate-spin motion-reduce:animate-pulse" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <path d="M21 12a9 9 0 1 1-6.2-8.6" />
      </svg>
    ) : state === "done" ? (
      <>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
        {done}
      </>
    ) : (
      children
    );

  return (
    <>
      <Button
        data-slot="hold-to-confirm"
        data-state={state}
        variant="secondary"
        disabled={disabled || state !== "idle"}
        focusableWhenDisabled={state !== "idle"}
        aria-busy={state === "working" || undefined}
        // The words below are hidden once it starts, so the button needs a name of its own.
        aria-label={state === "idle" ? undefined : state === "done" ? done : `${action}, working`}
        aria-describedby={state === "idle" ? `${id}-hint` : undefined}
        onPointerDown={(event) => {
          skipClick.current = false;
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          start(event.currentTarget);
        }}
        onPointerMove={move}
        onPointerUp={() => {
          if (!stop()) skipClick.current = true;
        }}
        onPointerCancel={leave}
        onKeyDown={keyDown}
        onKeyUp={keyUp}
        onBlur={leave}
        // A long press on a phone would open the menu of the browser.
        onContextMenu={(event) => since.current !== null && event.preventDefault()}
        onClick={(event) => {
          button.current = event.currentTarget;
          if (!skipClick.current) ask();
          skipClick.current = false;
        }}
        className={cn(
          "touch-pan-y overflow-hidden [-webkit-touch-callout:none]",
          variant === "destructive" && "bg-red-soft text-red-ink hover:not-data-disabled:bg-[color-mix(in_oklab,var(--red-soft)_88%,var(--red-ink))]",
          state !== "idle" && "opacity-100!",
          className,
        )}
        {...props}
      >
        <span className={cn("inline-flex items-center gap-2", state !== "idle" && "invisible")}>{children}</span>
        {/* The same words on the fill, so each letter changes color where the edge of the fill is. */}
        <span
          ref={fill}
          aria-hidden="true"
          style={{ clipPath: state === "idle" ? empty : "inset(0)" }}
          className={cn(
            "absolute -inset-px flex items-center justify-center gap-2 transition-[clip-path,background-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            state === "done" ? "bg-green-soft text-green-ink" : variant === "destructive" ? "bg-destructive text-background" : "bg-primary text-primary-foreground",
          )}
        >
          {face}
        </span>
      </Button>
      <span id={`${id}-hint`} hidden>
        Or press once to confirm in two steps.
      </span>
      <span role="status" className="sr-only">
        {state === "working" ? "Working" : state === "done" ? done : ""}
      </span>
      <Popover open={asking} onOpenChange={setAsking}>
        <PopoverContent anchor={button} initialFocus={cancel} finalFocus={button} aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`}>
          <PopoverTitle id={`${id}-title`}>{problem ? "That did not work" : `${action}?`}</PopoverTitle>
          <PopoverDescription id={`${id}-text`}>{problem || description || "Confirm here, or hold the button to do it at once."}</PopoverDescription>
          <div className="mt-4 flex justify-end gap-2">
            <PopoverClose render={<Button ref={cancel} variant="secondary" size="sm" />}>Cancel</PopoverClose>
            <Button variant={variant} size="sm" onClick={confirm}>
              {problem ? "Try again" : action}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
