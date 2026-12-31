"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { Checklist } from "@/components/presets/checklist";
import { flyHome, pointAt, pointStyles } from "@/components/presets/onboarding-checklist-point";
import { Progress } from "@/components/presets/progress";
import { cn } from "@/lib/utils";

const never = () => () => {};

export interface OnboardingStep {
  id: string;
  title: string;
  /** Why it helps, in one or two sentences. */
  description?: string;
  done: boolean;
  /** The id of the control on this page that does the step. "Show me" points at it. */
  target?: string;
  /** The page where the step is done, when it is not this one. */
  href?: string;
  /** What the button says. */
  label?: string;
}

export interface OnboardingChecklistProps {
  /** Three to six steps, the most useful first. */
  steps: OnboardingStep[];
  title?: string;
  doneTitle?: string;
  doneText?: string;
  /** The id of the button that brings the list back, such as Help. The list flies into it when people hide it. */
  home?: string;
  open?: boolean;
  defaultOpen?: boolean;
  /** Called when people hide the list. Save it, so it stays away next time. */
  onOpenChange?: (open: boolean) => void;
  /** Starts as one small line. On a phone it always does. */
  defaultSmall?: boolean;
  className?: string;
}

const ease = "ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

/** The first steps in a corner of your product. Each one is done in the product itself, not in the list. */
export function OnboardingChecklist({
  steps,
  title = "Get started",
  doneTitle = "You are all set",
  doneText,
  home,
  open: controlled,
  defaultOpen = true,
  onOpenChange,
  defaultSmall = false,
  className,
}: OnboardingChecklistProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  // Until people choose: on a phone the whole list would cover the page it is about.
  const isPhone = useSyncExternalStore(never, () => innerWidth < 640, () => false);
  const [chosen, setSmall] = useState<boolean | undefined>(defaultSmall || undefined);
  const small = chosen ?? isPhone;

  const box = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);
  const wasSmall = useRef(small);

  const doneCount = steps.filter(({ done }) => done).length;
  const [said, setSaid] = useState({ doneCount, text: "" });
  if (said.doneCount !== doneCount) setSaid({ doneCount, text: `${doneCount} of ${steps.length} steps done` });
  const next = steps.find(({ done }) => !done);


  function setOpen(value: boolean) {
    setInner(value);
    onOpenChange?.(value);
  }

  useLayoutEffect(() => {
    if (wasOpen.current === open || !box.current) return;
    wasOpen.current = open;
    const button = home ? document.getElementById(home) : null;
    const flight = flyHome(box.current, button, !open);
    if (open) {
      focusFirst(small ? line.current?.parentElement : list.current);
      return;
    }
    // The list is gone, so the keyboard goes on from the button that brings it back.
    if (box.current.contains(document.activeElement)) button?.focus({ preventScroll: true });
    flight.onfinish = () => {
      setPresent(false);
      setSmall(false);
      wasSmall.current = false;
    };
    return () => flight.cancel();
  }, [open, home, small]);

  useEffect(() => {
    if (wasSmall.current === small) return;
    wasSmall.current = small;
    // A page that just opened keeps its focus.
    if (chosen === undefined) return;
    // Not when it got small to make room for the ring. The focus is in the product then.
    if (document.activeElement === document.body || box.current?.contains(document.activeElement)) focusFirst(small ? line.current?.parentElement : list.current);
  }, [small, chosen]);

  function show(from: HTMLElement, id: string) {
    const target = document.getElementById(id);
    if (!target || !box.current) return;
    pointAt(from, target);
    const [mine, theirs] = [box.current.getBoundingClientRect(), target.getBoundingClientRect()];
    const covers = mine.left < theirs.right + 8 && mine.right > theirs.left - 8 && mine.top < theirs.bottom + 8 && mine.bottom > theirs.top - 8;
    if (covers || innerWidth < 640) setSmall(true);
  }

  // Without steps, such as while you load them, there is nothing to show.
  if (!present || steps.length === 0) return null;
  return (
    <div
      ref={box}
      data-slot="onboarding-checklist"
      className={cn("pointer-events-none fixed right-4 bottom-4 z-40 grid max-sm:left-4 sm:w-[22rem] items-end justify-items-end *:col-start-1 *:row-start-1", className)}
    >
      <style href="onboarding-checklist" precedence="default">
        {pointStyles}
      </style>

      {/* The list closes like a shutter, down to the size of the line. */}
      <div
        ref={list}
        inert={small}
        className={cn(
          "pointer-events-auto w-full rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) transition-[clip-path,opacity] duration-400",
          ease,
          small ? "opacity-0 [clip-path:inset(calc(100%-2.75rem)_0_0_0_round_1rem)] sm:[clip-path:inset(calc(100%-2.75rem)_0_0_calc(100%-18rem)_round_1rem)]" : "[clip-path:inset(-2rem_-2rem_-2rem_-2rem_round_1rem)]",
        )}
      >
        <Checklist
          title={title}
          items={steps.map(({ id, title: name, description, done, target, href, label = target ? "Show me" : "Go there" }) => ({
            id,
            title: name,
            description,
            done,
            action: href ? (
              <Button size="sm" nativeButton={false} render={<a href={href} />}>
                {label}
              </Button>
            ) : target ? (
              <Button size="sm" onClick={(event) => show(event.currentTarget, target)}>
                {label}
              </Button>
            ) : undefined,
          }))}
          doneTitle={doneTitle}
          doneText={doneText}
          open
          onOpenChange={() => setOpen(false)}
          className="border-0 bg-transparent shadow-none"
        />
        {next && (
          <div className="flex justify-end border-t px-3 py-2">
            <Button variant="secondary" size="sm" onClick={() => setSmall(true)}>
              Later
            </Button>
          </div>
        )}
      </div>

      <div
        inert={!small}
        className={cn(
          "pointer-events-auto flex h-11 w-full items-center sm:w-72 rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) pr-1.5 transition-opacity duration-250",
          ease,
          !small && "opacity-0",
        )}
      >
        <button
          ref={line}
          type="button"
          onClick={() => setSmall(false)}
          className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl pl-3 text-left text-sm outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <Progress shape="ring" size={18} value={doneCount} max={steps.length} valueText="" done="" aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 flex-1 truncate font-semibold">
            {next && <span className="sr-only">{`${title}, ${doneCount} of ${steps.length} done. `}</span>}
            {next ? `Next: ${next.title}` : doneTitle}
          </span>
        </button>
        <Button variant="ghost" size="icon" className="size-8 text-muted-foreground" aria-label={`Hide “${title}”`} onClick={() => setOpen(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Button>
        <span role="status" className="sr-only">
          {small && said.text}
        </span>
      </div>
    </div>
  );
}

function focusFirst(part?: HTMLElement | null) {
  const step = part?.querySelector<HTMLElement>("[aria-expanded=true]") ?? part?.querySelector("button");
  step?.focus({ preventScroll: true });
}
