"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useEffect, useRef } from "react";
import type { PromptVersion } from "@/components/presets/prompt-editor-names";
import { cn } from "@/lib/utils";

/** A saved version by its number, or the text people write now. */
export type PromptSource = number | "draft";

export interface VersionLineProps {
  versions: PromptVersion[];
  value: PromptSource;
  onValueChange: (value: PromptSource) => void;
  /** The draft is not the same as the live version. */
  changed: boolean;
}

const dot =
  "relative z-1 grid h-8 min-w-8 cursor-pointer place-items-center rounded-full px-2.5 text-xs font-medium tabular-nums outline-ring transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none pointer-coarse:h-10 pointer-coarse:min-w-10";

// The left side fades when older versions are hidden there.
const fade = `
@property --versions-start { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes versions-start { to { --versions-start: 2.5rem; } }
@supports (animation-timeline: scroll()) {
  [data-slot=prompt-versions] {
    mask-image: linear-gradient(to right, transparent, #000 var(--versions-start));
    animation: versions-start linear both;
    animation-timeline: scroll(self x);
    animation-range: 0 2.5rem;
  }
}`;

/** All versions on one line, with the draft at the end. The arrow keys walk through them, and the text follows. */
export function VersionLine({ versions, value, onValueChange, changed }: VersionLineProps) {
  const line = useRef<HTMLDivElement>(null);
  const live = versions.at(-1)?.number;

  // With many versions the line scrolls. The newest ones are the ones people need.
  useEffect(() => {
    line.current?.scrollTo({ left: line.current.scrollWidth });
  }, [versions.length]);

  return (
    <RadioGroup
      ref={line}
      data-slot="prompt-versions"
      aria-label="Versions"
      value={value}
      onValueChange={onValueChange}
      className="-mx-1 flex max-w-full items-start overflow-x-auto p-1 [scrollbar-width:none]"
    >
      <style href="presets-prompt-versions" precedence="default">
        {fade}
      </style>
      {versions.map(({ number }) => (
        <div key={number} className="flex min-w-12 items-start transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          <span className="flex flex-col items-center gap-1">
            <Radio.Root
              value={number}
              aria-label={`Version ${number}${number === live ? ", live" : ""}`}
              className={cn(dot, "bg-secondary text-secondary-foreground hover:not-data-checked:bg-[color-mix(in_oklab,var(--secondary)_88%,var(--foreground))] data-checked:bg-primary data-checked:text-primary-foreground")}
            >
              {number}
            </Radio.Root>
            {number === live && (
              <span aria-hidden="true" className="flex items-center gap-1 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-success" />
                Live
              </span>
            )}
          </span>
          <span aria-hidden="true" className={cn("mt-4 w-4 min-w-1.5 border-t-2 border-border @2xl:w-6 pointer-coarse:mt-5", number === live && "-ml-1 w-5 @2xl:w-7", number === live && changed && "border-dashed border-input")} />
        </div>
      ))}
      <Radio.Root
        value="draft"
        className={cn(dot, "shrink-0 px-3.5 data-checked:bg-primary data-checked:text-primary-foreground", changed ? "bg-yellow-soft text-yellow-ink" : "bg-secondary text-secondary-foreground")}
      >
        Draft
      </Radio.Root>
    </RadioGroup>
  );
}
