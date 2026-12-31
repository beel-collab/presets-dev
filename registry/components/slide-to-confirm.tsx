"use client";

import { type ComponentProps, type PointerEvent, type ReactNode, useId, useImperativeHandle, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface SlideToConfirmProps extends Omit<ComponentProps<"div">, "children"> {
  /** What it does, such as "Send $240". It says "Slide to send $240". */
  action: string;
  /** Does it. Return a promise to show that it is working. Throw an Error with a readable message when it fails. */
  onConfirm: () => unknown;
  /** What happens, for people who press instead of sliding. */
  description?: ReactNode;
  /** The words while it works and when it is done. */
  working?: string;
  done?: string;
  /** The words before and at the end of the way, for another language. */
  slideLabel?: string;
  releaseLabel?: string;
  disabled?: boolean;
}

// From here to the end of the way, letting go does it.
const near = 0.92;
const glide = "duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-dragging/slide:duration-0 motion-reduce:transition-none";

/** Slide to the end and let go. Pressing the knob asks first, for people who cannot or do not want to slide. */
export function SlideToConfirm({
  action,
  onConfirm,
  description,
  working = "One moment",
  done = "Done",
  slideLabel = `Slide to ${action.charAt(0).toLowerCase()}${action.slice(1)}`,
  releaseLabel = `Let go to ${action.charAt(0).toLowerCase()}${action.slice(1)}`,
  disabled = false,
  className,
  ref,
  ...props
}: SlideToConfirmProps) {
  const [state, setState] = useState<"idle" | "working" | "done">("idle");
  const [ready, setReady] = useState(false);
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState("");
  const track = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => track.current!, []);
  const knob = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ from: number; way: number; at: number; moved: boolean }>(null);
  const skipClick = useRef(false);
  const id = useId();

  /** Where the knob is, from 0 to 1. Not in state, so nothing is drawn again while it follows the finger. */
  function place(at: number) {
    track.current?.style.setProperty("--at", String(at));
  }

  async function confirm() {
    setAsking(false);
    setState("working");
    place(1);
    try {
      await onConfirm();
      setState("done");
    } catch (error) {
      place(0);
      setState("idle");
      setProblem((error instanceof Error && error.name === "Error" && error.message) || "Please try again.");
      setAsking(true);
    }
  }

  function start(event: PointerEvent<HTMLButtonElement>) {
    skipClick.current = false;
    if (event.button !== 0 || state !== "idle" || disabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const box = track.current!;
    // In languages that read from right to left, the way goes to the left.
    const side = getComputedStyle(box).direction === "rtl" ? -1 : 1;
    drag.current = { from: event.clientX, way: (box.clientWidth - box.clientHeight) * side, at: 0, moved: false };
  }

  function move(event: PointerEvent) {
    const now = drag.current;
    if (!now) return;
    const distance = event.clientX - now.from;
    // A finger that presses always moves a little.
    if (!now.moved && Math.abs(distance) < 4) return;
    now.moved = true;
    now.at = Math.min(Math.max(distance / now.way, 0), 1);
    track.current!.dataset.dragging = "";
    place(now.at);
    const isNear = now.at >= near;
    if (isNear && !ready) navigator.vibrate?.(10);
    setReady(isNear);
  }

  function stop(letGo: boolean) {
    const last = drag.current;
    drag.current = null;
    delete track.current!.dataset.dragging;
    setReady(false);
    if (!last?.moved) return;
    skipClick.current = letGo;
    if (letGo && last.at >= near) confirm();
    else place(0);
  }

  const face = {
    idle: releaseLabel,
    working: (
      <>
        <svg viewBox="0 0 24 24" className="size-4 shrink-0 animate-spin motion-reduce:animate-pulse" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-6.2-8.6" />
        </svg>
        {working}
      </>
    ),
    done: (
      <>
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
        {done}
      </>
    ),
  }[state];

  return (
    <>
      <div
        ref={track}
        data-slot="slide-to-confirm"
        data-state={state}
        className={cn(
          "group/slide @container relative h-14 w-full rounded-full bg-secondary text-base font-medium text-secondary-foreground select-none",
          "[--rest:calc((100cqw-3.5rem)*(1-var(--at,0)))]",
          disabled && "opacity-50",
          // The knob has become the whole shape, and so does its focus ring.
          state !== "idle" && "outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          style={{ opacity: "calc(1 - var(--at, 0) * 1.6)" }}
          className={cn("absolute inset-0 flex items-center justify-center px-15 text-center leading-tight text-balance transition-opacity", glide)}
        >
          {slideLabel}
        </span>
        {/* One dark shape: a circle at first, that gets longer with the finger until it fills the way. */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-primary px-6 text-primary-foreground transition-[clip-path,background-color,color]",
            "[clip-path:inset(0.25rem_calc(0.25rem+var(--rest))_0.25rem_0.25rem_round_99px)] rtl:[clip-path:inset(0.25rem_0.25rem_0.25rem_calc(0.25rem+var(--rest))_round_99px)]",
            glide,
            state === "done" && "bg-green-soft text-green-ink",
          )}
        >
          <span
            className={cn(
              "flex min-w-0 items-center gap-2 transition-opacity duration-150 motion-reduce:transition-none",
              state === "idle" && !ready && "opacity-0",
              state === "idle" && "pe-8",
            )}
          >
            <span className="contents">{face}</span>
          </span>
        </span>
        <button
          ref={knob}
          type="button"
          // Keeps focus while it works, so that people do not lose their place.
          aria-disabled={disabled || state !== "idle" || undefined}
          aria-label={state === "done" ? done : action}
          aria-describedby={state === "idle" ? `${id}-hint` : undefined}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={() => stop(true)}
          onPointerCancel={() => stop(false)}
          onKeyDown={(event) => event.key === "Escape" && drag.current && stop(false)}
          onClick={() => {
            if (skipClick.current || disabled || state !== "idle") return void (skipClick.current = false);
            setProblem("");
            setAsking(true);
          }}
          className={cn(
            "group/knob absolute start-1 top-1 grid size-12 touch-pan-y cursor-grab place-items-center rounded-full text-primary-foreground outline-ring transition-[translate] focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing",
            "translate-x-[calc(100cqw-3.5rem-var(--rest))] rtl:translate-x-[calc(var(--rest)-100cqw+3.5rem)]",
            glide,
            (disabled || state !== "idle") && "cursor-default active:cursor-default",
            state !== "idle" && "outline-hidden focus-visible:outline-0",
          )}
        >
          <svg
            viewBox="0 0 24 24"
            className={cn("size-5 transition-[opacity,translate] duration-200 motion-reduce:transition-none rtl:-scale-x-100", state === "idle" ? "group-hover/knob:translate-x-0.5 rtl:group-hover/knob:-translate-x-0.5" : "opacity-0")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </button>
        <span id={`${id}-hint`} hidden>
          Slide to the end, or press to confirm in two steps.
        </span>
      </div>
      <span role="status" className="sr-only">
        {state === "working" ? working : state === "done" ? done : ""}
      </span>
      <Popover open={asking} onOpenChange={setAsking}>
        <PopoverContent anchor={track} initialFocus={cancel} finalFocus={knob}>
          <PopoverTitle>{problem ? "That did not work" : `${action}?`}</PopoverTitle>
          <PopoverDescription>{problem || description || "Confirm here, or slide to the end."}</PopoverDescription>
          <div className="mt-4 flex justify-end gap-2">
            <PopoverClose render={<Button ref={cancel} variant="secondary" size="sm" />}>Cancel</PopoverClose>
            <Button size="sm" onClick={confirm}>
              {problem ? "Try again" : action}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
