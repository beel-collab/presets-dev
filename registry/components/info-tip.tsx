"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { type ReactNode, useId, useState } from "react";
import { Popover, PopoverContent, type PopoverContentProps, PopoverTrigger } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface InfoTipProps extends Pick<PopoverContentProps, "side" | "align"> {
  /** The word or number it explains, such as "Return rate". Screen readers say "About Return rate". */
  label: string;
  /** One to three short sentences. It may have a link. */
  children: ReactNode;
  /** Underlines a word in a text and explains it, in place of the small i. */
  word?: ReactNode;
  /** For the small i or the word. */
  className?: string;
}

/** Explains one thing. Opens under the mouse, with the keyboard and with a tap. */
export function InfoTip({ label, children, word, side = "top", align = "center", className }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        data-slot="info-tip"
        openOnHover
        delay={150}
        closeDelay={100}
        aria-label={word ? undefined : `About ${label}`}
        aria-describedby={open ? id : undefined}
        // Only the keyboard opens it on focus. A press also gives focus, and would open and close it at once.
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && setOpen(true)}
        className={cn(
          "cursor-help outline-ring transition-colors focus-visible:outline-2",
          word
            ? "rounded-xs underline decoration-muted-foreground/60 decoration-dotted decoration-from-font underline-offset-4 hover:decoration-current focus-visible:outline-offset-2 data-popup-open:decoration-current"
            : // The button is larger than the i, and takes no more room than the i. On touch screens it grows once more.
              "relative -m-1 inline-grid size-6 shrink-0 place-items-center rounded-full align-middle text-muted-foreground before:absolute before:-inset-2.5 before:hidden hover:text-foreground focus-visible:-outline-offset-1 data-popup-open:text-foreground pointer-coarse:before:block",
          className,
        )}
      >
        {word ?? (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5.5M12 7.5h.01" />
          </svg>
        )}
      </PopoverTrigger>
      <PopoverContent
        id={id}
        side={side}
        align={align}
        aria-label={label}
        initialFocus={false}
        finalFocus={false}
        className="w-fit max-w-[min(17rem,var(--available-width))] overflow-visible max-sm:max-w-45 px-3.5 py-2.5 leading-normal font-normal text-pretty [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4"
      >
        {children}
        {/* Points at the i that was pressed. */}
        <BasePopover.Arrow className="data-[side=bottom]:-top-1.75 data-[side=bottom]:rotate-180 data-[side=left]:-right-2.75 data-[side=left]:-rotate-90 data-[side=right]:-left-2.75 data-[side=right]:rotate-90 data-[side=top]:-bottom-1.75">
          <svg viewBox="0 0 16 8" className="block h-2 w-4" fill="none" aria-hidden="true">
            <path d="M0 0h16L8 7.5Z" className="fill-popover" />
            <path d="m.5 .5 7.5 7 7.5-7" className="stroke-border" />
          </svg>
        </BasePopover.Arrow>
      </PopoverContent>
    </Popover>
  );
}
