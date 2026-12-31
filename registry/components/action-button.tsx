"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { Popover, PopoverContent } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export type ActionStatus = "idle" | "working" | "done" | "failed";

export interface ActionButtonProps extends Omit<ButtonProps, "loading" | "onClick"> {
  /** Does it. Return the promise, so the button can follow it. Throw an Error with a readable message when it fails. */
  onAction?: () => unknown;
  /** The words after the press. Keep them as short as the label. */
  words?: { working?: string; done?: string; failed?: string };
  /** How long it says that it is done, in milliseconds. 0 keeps it, for things people do once. */
  resetAfter?: number;
  /** Follows your own state, such as that of a form, in place of onAction. */
  status?: ActionStatus;
  /** Why it failed. Only with status. With onAction, it is the message of the Error. */
  problem?: string;
}

const order: ActionStatus[] = ["idle", "working", "done", "failed"];
const icons = {
  done: "M5 12.5 10 17.5 19.5 7",
  failed: "M20 11a8 8 0 1 0-2.3 6.2M20 5v6h-6",
};

/** A button that follows its task: working, done, or failed with another try. Its width never changes. */
export function ActionButton({ onAction, words, resetAfter = 2000, status: given, problem: givenProblem, disabled, className, children, ref, ...props }: ActionButtonProps) {
  const [own, setOwn] = useState<ActionStatus>("idle");
  const [ownProblem, setProblem] = useState("");
  const [closed, setClosed] = useState(false);
  const button = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const status = given ?? own;
  const problem = given ? givenProblem : ownProblem;
  useEffect(() => () => clearTimeout(timer.current), []);

  async function run() {
    setOwn("working");
    setClosed(false);
    try {
      await onAction?.();
      setOwn("done");
      if (resetAfter) timer.current = setTimeout(() => setOwn("idle"), resetAfter);
    } catch (error) {
      // Errors from fetch and from broken code have other names, and their messages are not for people.
      setProblem((error instanceof Error && error.name === "Error" && error.message) || "That did not work.");
      setOwn("failed");
    }
  }

  const faces: Record<ActionStatus, ReactNode> = {
    idle: children,
    working: (
      <>
        <svg viewBox="0 0 24 24" className="animate-spin motion-reduce:animate-pulse" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-6.2-8.6" />
        </svg>
        {words?.working ?? "Working"}
      </>
    ),
    done: (
      <>
        <Icon path={icons.done} drawn={status === "done"} />
        {words?.done ?? "Done"}
      </>
    ),
    failed: (
      <>
        <Icon path={icons.failed} drawn={status === "failed"} />
        {words?.failed ?? "Try again"}
      </>
    ),
  };

  return (
    <>
      <Button
        data-slot="action-button"
        data-state={status}
        disabled={disabled || status === "working" || status === "done"}
        focusableWhenDisabled={status !== "idle"}
        aria-busy={status === "working" || undefined}
        ref={(element) => {
          button.current = element;
          if (typeof ref === "function") return ref(element);
          if (ref) ref.current = element;
        }}
        onClick={given ? undefined : run}
        className={cn(
          "duration-200",
          // Fast work goes straight to its end, without a flash of the spinner.
          status === "working" && "delay-150",
          status === "done" && "border-transparent bg-green-soft text-green-ink opacity-100!",
          status === "failed" && "border-transparent bg-red-soft text-red-ink hover:not-data-disabled:bg-[color-mix(in_oklab,var(--red-soft)_88%,var(--red-ink))] hover:not-data-disabled:text-red-ink",
          className,
        )}
        {...props}
      >
        {/* All words are there from the start, so the button is as wide as the longest and nothing around it moves. */}
        <span className="grid">
          {order.map((one, index) => (
            <span
              key={one}
              aria-hidden={one !== status}
              className={cn(
                "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-[opacity,translate,visibility] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                one !== status && "invisible opacity-0 duration-100",
                one !== status && (index < order.indexOf(status) ? "-translate-y-2" : "translate-y-2"),
                status === "working" && "delay-150",
              )}
            >
              {faces[one]}
            </span>
          ))}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {status === "working" ? (words?.working ?? "Working") : status === "done" ? (words?.done ?? "Done") : ""}
      </span>
      <Popover open={status === "failed" && Boolean(problem) && !closed} onOpenChange={(open) => setClosed(!open)}>
        <PopoverContent role="alert" side="top" anchor={button} initialFocus={false} finalFocus={false} className="w-fit max-w-64 px-3 py-2 text-pretty">
          {problem}
        </PopoverContent>
      </Popover>
    </>
  );
}

/** Draws itself when its state arrives. */
function Icon({ path, drawn }: { path: string; drawn: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path
        d={path}
        pathLength={1}
        strokeDasharray="1 2"
        strokeDashoffset={drawn ? 0 : 1}
        className={cn("motion-reduce:transition-none", drawn && "transition-[stroke-dashoffset] delay-75 duration-300 ease-out")}
      />
    </svg>
  );
}
