"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { IconMorph } from "@/components/presets/icon-morph";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface CopyButtonProps extends Omit<ButtonProps, "value"> {
  /** The text to copy. */
  value: string;
  /** Called after the text is on the clipboard. */
  onCopied?: () => void;
  /** Your own way to copy, such as in a desktop app. When it throws, people get a box with the text to copy by hand. */
  write?: (text: string) => Promise<void> | void;
}

/** Copies a value and says so for two seconds. Without children it is only an icon. */
export function CopyButton({ value, onCopied, write, children, variant, size, onClick, ...props }: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  // Counts copies, so pressing again starts the two seconds over.
  const [copies, setCopies] = useState(0);
  const button = useRef<HTMLElement>(null);
  const text = useRef<HTMLTextAreaElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (copies === 0) return;
    const timer = setTimeout(() => setState((now) => (now === "copied" ? "idle" : now)), 2000);
    return () => clearTimeout(timer);
  }, [copies]);

  async function copy() {
    try {
      await (write ? write(value) : navigator.clipboard.writeText(value));
    } catch {
      // No permission, or the page is not on https.
      setState("blocked");
      return;
    }
    setState("copied");
    setCopies((count) => count + 1);
    onCopied?.();
  }

  return (
    <>
      <Button
        data-slot="copy-button"
        variant={variant ?? (children ? "secondary" : "ghost")}
        size={size ?? (children ? "default" : "icon")}
        aria-label={children ? undefined : "Copy"}
        {...props}
        onClick={(event) => {
          onClick?.(event);
          button.current = event.currentTarget;
          copy();
        }}
      >
        <IconMorph icon="copy" active={state === "copied"} className={cn("size-4.5", state === "copied" ? !children && "text-success" : "opacity-75")} />
        {typeof children === "string" ? (
          // Both words are always there, so the button keeps its width. The second one is not part of the name of the button.
          <span
            data-copied={state === "copied" || undefined}
            className="grid justify-items-start *:[grid-area:1/1] after:invisible after:content-['Copied'/''] after:[grid-area:1/1] data-copied:after:visible"
          >
            <span className={cn(state === "copied" && "opacity-0")}>{children}</span>
          </span>
        ) : (
          children
        )}
      </Button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Copied" : ""}
      </span>
      <Popover open={state === "blocked"} onOpenChange={(open) => !open && setState("idle")}>
        <PopoverContent anchor={button} initialFocus={text} finalFocus={button} aria-labelledby={titleId}>
          <PopoverTitle id={titleId}>Your browser blocked copying</PopoverTitle>
          <PopoverDescription>The text is selected, so you can copy it yourself.</PopoverDescription>
          <textarea
            ref={text}
            readOnly
            rows={1}
            aria-label="Text to copy"
            value={value}
            onFocus={(event) => event.currentTarget.select()}
            className="mt-3 block field-sizing-content max-h-32 w-full resize-none rounded-md border border-input bg-background px-3 py-2 font-mono text-base wrap-anywhere outline-ring focus-visible:outline-2 focus-visible:-outline-offset-1 sm:text-xs"
          />
        </PopoverContent>
      </Popover>
    </>
  );
}

export interface CopyValueProps extends Omit<CopyButtonProps, "children"> {
  /** Shown instead of the value, such as a key with most of it hidden. */
  children?: string;
  /** How many characters stay visible at the end when the value does not fit. */
  end?: number;
}

/** Shows the value and copies it when pressed. A long value is cut in the middle, because the ends tell values apart. */
export function CopyValue({ value, end = 6, className, children: shown = value, ...props }: CopyValueProps) {
  const cut = shown.length > end * 2 ? shown.length - end : shown.length;

  return (
    <CopyButton
      data-slot="copy-value"
      value={value}
      variant="ghost"
      aria-label={`Copy ${shown}`}
      className={cn("max-w-full min-w-0 shrink justify-start px-2 font-mono text-xs font-normal [&>span]:min-w-0 [&>span]:flex-row-reverse", className)}
      {...props}
    >
      <span className="flex min-w-0">
        <span className="truncate">{shown.slice(0, cut)}</span>
        <span className="shrink-0">{shown.slice(cut)}</span>
      </span>
    </CopyButton>
  );
}
