"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

/** From here on, letting go refreshes. In pixels, like the space the list leaves free while it loads. */
const enough = 60;
/** The list follows the finger at first, and then gets heavier. */
const pulled = (distance: number) => (distance * 170) / (distance + 170);
const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

const words = {
  button: "Refresh",
  pull: "Pull to refresh",
  release: "Let go to refresh",
  loading: "Refreshing",
  done: "Up to date",
  error: "Could not refresh. Try again.",
};

// The last row fades where there is more below. Browsers without scroll-driven animations show no fade.
const css = `
@property --pull-fade { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes pull-fade { from { --pull-fade: 4rem; } to { --pull-fade: 0px; } }
@supports (animation-timeline: scroll()) {
  [data-slot=pull-to-refresh-list] {
    mask-image: linear-gradient(to top, transparent, #000 var(--pull-fade));
    animation: pull-fade linear both;
    animation-timeline: scroll(self y);
    animation-range: calc(100% - 4rem) 100%;
  }
  [data-slot=pull-to-refresh-list]:focus-visible { mask-image: none; }
}`;

type Phase = "idle" | "pull" | "ready" | "loading" | "done";

export interface PullToRefreshProps extends Omit<ComponentProps<"section">, "title"> {
  /** Names the list. It stands above it, next to the refresh button. */
  title: ReactNode;
  /** One line under the title, such as "Updated at 9:41". */
  updated?: ReactNode;
  /** Loads the new things. Return a few words for the result, such as "2 new orders". Let the promise fail when it does not work. */
  onRefresh: () => Promise<string | void>;
  /** Replace the words, for another language. */
  labels?: Partial<typeof words>;
}

export function PullToRefresh({ title, updated, onRefresh, labels, className, children, ...props }: PullToRefreshProps) {
  const text = { ...words, ...labels };
  const id = useId();
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState("");
  const [failed, setFailed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const busy = phase === "loading" || phase === "done";

  async function refresh() {
    if (busy) return;
    setPhase("loading");
    setFailed(false);
    setResult("");
    try {
      // Long enough to see that something happened.
      const [said] = await Promise.all([onRefresh(), wait(500)]);
      setResult(said || text.done);
      setPhase("done");
      await wait(1100);
    } catch {
      setFailed(true);
    }
    setPhase("idle");
  }

  const start = useEffectEvent(() => !busy);
  const pull = useEffectEvent((height: number) => {
    const next = height > enough ? "ready" : "pull";
    if (next !== phase) setPhase(next);
  });
  const letGo = useEffectEvent((canceled: boolean) => {
    if (phase === "ready" && !canceled) refresh();
    else if (phase === "pull" || phase === "ready") setPhase("idle");
  });

  useEffect(() => {
    const box = boxRef.current!;
    const root = rootRef.current!;
    let from: { x: number; y: number } | null = null;
    let pulling = false;

    function touchStart(event: TouchEvent) {
      const { clientX: x, clientY: y } = event.touches[0];
      from = event.touches.length === 1 && box.scrollTop <= 0 && start() ? { x, y } : null;
    }
    function touchMove(event: TouchEvent) {
      if (!from) return;
      const { clientX, clientY } = event.touches[0];
      const down = clientY - from.y;
      if (!pulling) {
        if (!down && clientX === from.x) return;
        // Up scrolls the list, and sideways belongs to what is in the list.
        if (down <= 0 || Math.abs(clientX - from.x) > down || !event.cancelable) return void (from = null);
        pulling = true;
      }
      event.preventDefault();
      const height = pulled(Math.max(down, 0));
      root.style.setProperty("--pull", `${height}px`);
      root.style.setProperty("--part", `${Math.min(height / enough, 1)}`);
      pull(height);
    }
    function touchEnd(event: TouchEvent) {
      from = null;
      if (!pulling) return;
      pulling = false;
      root.style.removeProperty("--pull");
      root.style.removeProperty("--part");
      letGo(event.type === "touchcancel");
    }

    const stopper = new AbortController();
    const { signal } = stopper;
    box.addEventListener("touchstart", touchStart, { signal, passive: true });
    box.addEventListener("touchmove", touchMove, { signal, passive: false });
    box.addEventListener("touchend", touchEnd, { signal });
    box.addEventListener("touchcancel", touchEnd, { signal });
    return () => stopper.abort();
  }, []);

  const following = phase === "pull" || phase === "ready";
  const smooth = !following && "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

  return (
    <section data-slot="pull-to-refresh" aria-labelledby={id} className={cn("flex w-full flex-col overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)", className)} {...props}>
      <style href="presets-pull-to-refresh" precedence="default">
        {css}
      </style>
      <div className="relative z-10 flex items-center gap-4 border-b bg-card py-3 ps-4 pe-3">
        <div className="min-w-0 flex-1">
          <h3 id={id} className="truncate font-semibold">
            {title}
          </h3>
          {(updated || failed) && <p className={cn("text-sm text-pretty text-muted-foreground tabular-nums", failed && "text-destructive")}>{failed ? text.error : updated}</p>}
        </div>
        <Button variant="ghost" size="icon" aria-label={text.button} aria-disabled={busy || undefined} onClick={refresh} className="text-muted-foreground aria-disabled:opacity-40">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 11.5A8 8 0 1 0 18.2 17M20 5.5v6h-6" />
          </svg>
        </Button>
      </div>

      <div ref={rootRef} style={{ "--rest": busy ? `${enough}px` : "0px" } as CSSProperties} className="relative min-h-0 flex-1">
        <div
          aria-hidden="true"
          // Comes out from behind the bar, at the speed of the list.
          style={{ height: enough, transform: `translateY(calc((var(--pull, var(--rest)) - ${enough}px) / 2))` }}
          className={cn("absolute inset-x-0 top-0 flex items-center justify-center gap-2.5 text-sm font-medium text-muted-foreground", smooth, phase === "idle" && "opacity-0")}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              "size-5 transition-[color,scale] duration-200 motion-reduce:transition-none",
              phase === "loading" && "animate-spin text-foreground motion-reduce:animate-pulse",
              phase === "ready" && "scale-120 text-foreground",
              phase === "done" && "text-success",
            )}
          >
            {phase === "done" ? (
              <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray="1 2" className="transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
            ) : (
              <circle
                cx="12"
                cy="12"
                r="9"
                pathLength={100}
                className="origin-center -rotate-90"
                style={{ strokeDasharray: phase === "loading" ? "30 100" : "100 100", strokeDashoffset: phase === "loading" ? 0 : "calc(100 - var(--part, 0) * 100)" }}
              />
            )}
          </svg>
          {phase === "ready" ? text.release : phase === "loading" ? text.loading : phase === "done" ? result : text.pull}
        </div>
        <div
          ref={boxRef}
          tabIndex={0}
          role="group"
          aria-labelledby={id}
          aria-busy={phase === "loading" || undefined}
          data-slot="pull-to-refresh-list"
          style={{ transform: "translateY(var(--pull, var(--rest)))" }}
          className={cn("absolute inset-0 overflow-y-auto overscroll-contain bg-card outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2", smooth)}
        >
          {children}
        </div>
      </div>
      <span role="status" className="sr-only">
        {failed ? text.error : result}
      </span>
    </section>
  );
}
