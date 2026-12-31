"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { type ReactNode, useEffect, useState } from "react";
import { IconMorph } from "@/components/presets/icon-morph";
import { Markdown } from "@/components/presets/markdown";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface ReasoningProps extends Omit<Collapsible.Root.Props, "className" | "children" | "open" | "onOpenChange"> {
  className?: string;
  /** What the AI thinks, as markdown. Pass all of it each time more arrives. */
  text?: string;
  /** It is still thinking. The box is open while it works and folds when it is done, unless people chose otherwise. */
  working?: boolean;
  /** How long it took. Without it the time is counted here, from when working starts. */
  seconds?: number;
  locale?: string;
  /** Shown instead of the text. */
  children?: ReactNode;
}

/** Models write a bold title in a paragraph of its own. It belongs to the text under it, so the two become one. */
const titles = /^(\*\*[^*\n]+\*\*)[ \t]*\n+(?=\S)/gm;

export function Reasoning({ text = "", working = false, seconds, locale = "en-US", defaultOpen, children, className, ...props }: ReasoningProps) {
  const counted = useSeconds(working);
  const time = seconds ?? counted;
  const [choice, setChoice] = useState(defaultOpen);
  const [reading, setReading] = useState(false);
  // While it works only the newest lines show. Opened later, all of it does.
  const [small, setSmall] = useState(working);
  if (working && !small) setSmall(true);

  // Someone who is still reading keeps the box open until the mouse leaves it.
  const open = choice ?? (working || reading);
  const label = working ? ((!open && findTopic(text)) || "Thinking") : time === undefined ? "Thoughts" : `Thought for ${writeTime(time, locale)}`;

  const [firstLabel] = useState(label);
  const content = children ?? (text && <Markdown text={text.replace(titles, "$1\\\n")} streaming={working} className="gap-2.5 text-sm leading-6 text-pretty text-muted-foreground" />);

  return (
    <Collapsible.Root
      data-slot="reasoning"
      open={open}
      onOpenChange={(next) => {
        setChoice(next);
        if (next && !working) setSmall(false);
      }}
      className={cn("w-full min-w-0 text-sm", className)}
      {...props}
    >
      <style href="reasoning" precedence="default">
        {"@keyframes reasoning-in { from { opacity: 0; translate: 0 6px } }"}
      </style>
      <Collapsible.Trigger className="group -mx-2 flex h-8 max-w-[calc(100%+1rem)] cursor-pointer items-center gap-1.5 rounded-(--radius-button) px-2 text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 pointer-coarse:h-10">
        <span key={label} className={cn("min-w-0 truncate", label !== firstLabel && "motion-safe:[animation:reasoning-in_250ms_cubic-bezier(0.16,1,0.3,1)]")}>
          <TextShimmer active={working} className={cn(!working && "text-inherit")}>
            {label}
          </TextShimmer>
        </span>
        {working && time !== undefined && time >= 3 && (
          <span aria-hidden="true" className="tabular-nums">
            {writeTime(time, locale, "narrow")}
          </span>
        )}
        <IconMorph icon="chevron" active={open} className="size-3.5" />
      </Collapsible.Trigger>
      {content && (
        <Collapsible.Panel
          onPointerEnter={() => setReading(true)}
          onPointerLeave={() => setReading(false)}
          className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none"
        >
          <div className="mt-1 rounded-xl bg-foreground/4 px-4 py-3">
            <div
              tabIndex={small ? 0 : undefined}
              role={small ? "group" : undefined}
              aria-label={small ? "Thoughts" : undefined}
              // Turned around, the browser itself keeps the newest line in view, until people scroll up.
              className={cn(
                "flex flex-col-reverse outline-ring focus-visible:outline-2",
                small && "max-h-36 overflow-y-auto overscroll-contain mask-t-from-[calc(100%-2.5rem)] [scrollbar-width:none]",
              )}
            >
              <div>{content}</div>
            </div>
          </div>
        </Collapsible.Panel>
      )}
    </Collapsible.Root>
  );
}

/** Counts while working, by the clock, so a tab in the background does not lose time. */
function useSeconds(working: boolean) {
  const [seconds, setSeconds] = useState<number>();
  useEffect(() => {
    if (!working) return;
    const start = Date.now();
    const count = () => setSeconds((Date.now() - start) / 1000);
    const timer = setInterval(count, 1000);
    return () => {
      clearInterval(timer);
      count();
    };
  }, [working]);
  return seconds;
}

function writeTime(seconds: number, locale: string, unitDisplay: "long" | "narrow" = "long") {
  const [amount, unit] = seconds < 60 ? [Math.max(Math.round(seconds), 1), "second"] : [Math.round(seconds / 60), "minute"];
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay }).format(amount);
}

/** The last line that is a heading or all bold. Shows what it works on while the box is closed. */
function findTopic(text: string) {
  return [...text.matchAll(/^(?:#{1,6}\s+(.+)|\*\*(.+)\*\*)\s*$/gm)].map((match) => match[1] ?? match[2]).at(-1);
}
