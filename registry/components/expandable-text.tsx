"use client";

import { type ComponentProps, type CSSProperties, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

export interface ExpandableTextProps extends ComponentProps<"div"> {
  /** How many lines show at first. Text with only one line more shows in full. */
  lines?: number;
  moreLabel?: string;
  lessLabel?: string;
  /** What the text is about. Screen readers hear it after the label, to tell several of these apart. */
  about?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ExpandableText({
  lines = 4,
  moreLabel = "Read more",
  lessLabel = "Show less",
  about,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: ExpandableTextProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  // Undefined until it is measured in the browser.
  const [isLong, setIsLong] = useState<boolean>();
  /** The height that ends right below a line, also when there is space between paragraphs. */
  const [fold, setFold] = useState<number>();
  const folded = !open && isLong !== false;
  const label = open ? lessLabel : moreLabel;

  useLayoutEffect(() => {
    const text = content.current;
    if (!text) return;
    function measure() {
      if (!text) return;
      const { lineHeight, fontSize } = getComputedStyle(text);
      const line = parseFloat(lineHeight) || parseFloat(fontSize) * 1.2;
      // The button takes one line itself, so hiding a single line would save nothing.
      const range = document.createRange();
      range.selectNodeContents(text);
      const top = text.getBoundingClientRect().top;
      const ends = [...(range.getClientRects?.() ?? [])]
        .filter(({ height }) => height > 0 && height < line * 1.5)
        .map(({ bottom, height }) => bottom - top + Math.max(line - height, 0) / 2)
        .sort((a, b) => a - b);
      const last = ends.filter((end, index) => !index || end - ends[index - 1] > line / 2)[lines - 1] ?? lines * line;
      setFold(last);
      setIsLong(text.offsetHeight > last + line + 1);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(text);
    return () => observer.disconnect();
  }, [lines]);

  useEffect(() => {
    const element = box.current;
    if (!element || element.scrollTop === 0) return;
    // A link to words in the text can scroll the hidden part before React is ready to hear it.
    const frame = requestAnimationFrame(() => element.dispatchEvent(new Event("scroll")));
    return () => cancelAnimationFrame(frame);
  }, []);

  function change(next: boolean, animate: boolean) {
    const element = box.current;
    if (!element) return;
    const from = element.offsetHeight;
    flushSync(() => setOpen(next));
    element.getAnimations().forEach((animation) => animation.cancel());
    const to = element.offsetHeight;
    if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.animate(
        [
          { height: `${from}px`, maxHeight: "none" },
          { height: `${to}px`, maxHeight: "none" },
        ],
        { duration: 250, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
    }
    onOpenChange?.(next);
  }

  function toggle() {
    // When the start is above the screen, folding would leave people somewhere further down the page.
    const startIsAbove = open && box.current !== null && box.current.getBoundingClientRect().top < 0;
    change(!open, !startIsAbove);
    if (startIsAbove) box.current?.scrollIntoView({ block: "start" });
  }

  function showWhatWasFound() {
    // The browser scrolls the hidden part into view when its search finds something there, or when a link there gets focus.
    const hidden = box.current?.scrollTop ?? 0;
    if (!folded || hidden === 0) return;
    change(true, false);
    box.current?.scrollTo(0, 0);
    // Keeps the found words at the same place on the screen.
    window.scrollBy({ top: hidden, behavior: "instant" });
  }

  return (
    <div data-slot="expandable-text" className={cn("text-sm leading-6", className)} {...props}>
      <div
        ref={box}
        id={id}
        onScroll={showWhatWasFound}
        data-faded={(folded && isLong) || undefined}
        style={{ "--fold": fold ? `${fold}px` : `${lines}lh`, maxHeight: folded ? "var(--fold)" : undefined } as CSSProperties}
        className="presets-expandable-text -mx-1 scroll-mt-6 overflow-hidden px-1"
      >
        <div ref={content} className="flow-root">
          {children}
        </div>
      </div>
      {isLong !== false && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={about && `${label}: ${about}`}
          onClick={toggle}
          className={cn(
            "mt-2 -mb-1 flex cursor-pointer items-center gap-1 rounded-sm py-1 text-sm leading-5 font-medium text-foreground underline-offset-4 outline-ring hover:underline focus-visible:outline-2 focus-visible:outline-offset-2",
            isLong === undefined && "invisible",
          )}
        >
          {label}
          <svg viewBox="0 0 24 24" className={cn("size-4 text-muted-foreground transition-[rotate] duration-200 motion-reduce:transition-none", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      )}
      <style href="presets-expandable-text" precedence="default">
        {fadeStyles}
      </style>
    </div>
  );
}

// A registered length can move smoothly, so the fade goes away while the text opens.
const fadeStyles = `
@property --expandable-fade { syntax: "<length>"; inherits: false; initial-value: 0px; }
.presets-expandable-text {
  mask-image: linear-gradient(to top, rgb(0 0 0 / 0.2), #000 var(--expandable-fade));
  transition: --expandable-fade 250ms;
}
.presets-expandable-text[data-faded] { --expandable-fade: 2lh; }
@media (prefers-reduced-motion: reduce) { .presets-expandable-text { transition: none; } }`;
