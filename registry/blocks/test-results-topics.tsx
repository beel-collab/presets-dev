"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { CSSProperties } from "react";
import { sumUp, type TestCase } from "@/components/presets/test-results-sums";
import { cn } from "@/lib/utils";

export interface TopicLinesProps {
  cases: TestCase[];
  topics: string[];
  /** The chosen topic, or "" for all of them. */
  value: string;
  onValueChange: (topic: string) => void;
  before: string;
  after: string;
}

/** One line for each topic, from the old score to the new one. A good total can hide a topic that got worse. */
export function TopicLines({ cases, topics, value, onValueChange, before, after }: TopicLinesProps) {
  // Room for the longest numbers.
  const room = { "--numbers": `calc(${`${cases.length}/${cases.length}`.length}ch + 3rem)` } as CSSProperties;

  return (
    <div className="min-w-0" style={room}>
      <RadioGroup aria-label="Topics" value={value} onValueChange={onValueChange} className="flex flex-col">
        {["", ...topics].map((topic) => (
          <TopicLine key={topic} topic={topic} cases={topic ? cases.filter((one) => one.topic === topic) : cases} />
        ))}
      </RadioGroup>
      <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 px-2 text-xs text-muted-foreground @2xl:px-3">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-full border-2 border-muted-foreground" />
          {before}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-linear-to-r from-success from-50% to-destructive to-50%" />
          {after}
        </span>
        <span className="text-balance">Further right is better. Green went up, red went down.</span>
      </p>
    </div>
  );
}

const glide = "transition-[left,right,background-color] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

function TopicLine({ topic, cases }: { topic: string; cases: TestCase[] }) {
  const { total, before, after } = sumUp(cases);
  const [was, is] = [before.right, after.right];
  const at = (right: number) => `${total ? (right / total) * 100 : 0}%`;
  const color = is > was ? "bg-success" : is < was ? "bg-destructive" : "bg-foreground";
  const name = topic || "All topics";
  return (
    <Radio.Root
      value={topic}
      aria-label={`${name}: ${is} of ${total} right, ${was} before`}
      className={cn(
        "grid min-h-10 cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-md px-2 text-left outline-ring transition-colors not-data-checked:hover:bg-accent/60 focus-visible:outline-2 data-checked:bg-accent motion-reduce:transition-none @max-md:py-2 pointer-coarse:min-h-11 @md:grid-cols-[7.5rem_minmax(0,1fr)_var(--numbers)] @md:gap-x-1.5 @2xl:gap-x-5 @2xl:px-3",
        !topic && "font-semibold",
      )}
    >
      <span className="truncate" title={name}>
        {name}
      </span>
      {/* As much room at both ends as half a dot, so 0 and all stay inside. */}
      <span aria-hidden="true" className="relative mx-2 block h-4 @max-md:order-last @max-md:col-span-2 @max-md:mt-1">
        <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-input" />
        <span className={cn("absolute top-1/2 h-1 -translate-y-1/2", glide, color)} style={{ left: at(Math.min(was, is)), right: `calc(100% - ${at(Math.max(was, is))})` }} />
        {was !== is && <span className={cn("absolute top-1/2 size-3 -translate-1/2 rounded-full border-2 border-muted-foreground bg-card", glide)} style={{ left: at(was) }} />}
        <span className={cn("absolute top-1/2 size-4 -translate-1/2 rounded-full ring-2 ring-card", glide, color)} style={{ left: at(is) }} />
      </span>
      <span className="flex items-baseline justify-end gap-x-2 tabular-nums">
        {was !== is && <span className={cn("text-xs font-semibold", is > was ? "text-green-ink" : "text-red-ink")}>{is > was ? `+${is - was}` : `−${was - is}`}</span>}
        {is}/{total}
      </span>
    </Radio.Root>
  );
}
