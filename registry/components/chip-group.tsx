"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { type MouseEvent, type ReactNode, useEffect } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface ChipOption<Value extends string = string> {
  value: Value;
  label: ReactNode;
  /** How many things it finds. */
  count?: number;
  disabled?: boolean;
}

export interface ChipGroupProps<Value extends string = string>
  extends Omit<ToggleGroup.Props<Value>, "className" | "children" | "value" | "defaultValue" | "onValueChange" | "orientation"> {
  options: readonly ChipOption<Value>[];
  /** The chosen values. Always an array, also when only one can be chosen. */
  value?: readonly Value[];
  defaultValue?: readonly Value[];
  onValueChange?: (value: Value[]) => void;
  /** Several can be chosen at the same time. */
  multiple?: boolean;
  /** What a chosen chip shows: a check before the text, or a cross after it. */
  mark?: "check" | "remove";
  /** Adds a button that clears the choice. It shows when something is chosen. */
  clearable?: boolean;
  /** The form field name. The form gets one entry for each chosen chip. */
  name?: string;
  className?: string;
}

// The fades at the edges only show where there is more to scroll to.
const css = `
@property --chips-start { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --chips-end { syntax: "<length>"; inherits: false; initial-value: 0px; }
[data-slot="chip-group"] {
  mask-image: linear-gradient(to right, transparent, #000 var(--chips-start), #000 calc(100% - var(--chips-end)), transparent);
  transition: --chips-start 150ms, --chips-end 150ms;
}
[data-slot="chip-group"][data-more-left] { --chips-start: 32px; }
[data-slot="chip-group"][data-more-right] { --chips-end: 32px; }
@media (prefers-reduced-motion: reduce) { [data-slot="chip-group"] { transition: none; } }
`;

const chip = [
  "group relative inline-flex h-8 shrink-0 cursor-pointer items-center rounded-(--radius-button) border border-input bg-background px-4.5 text-sm whitespace-nowrap text-muted-foreground transition-colors select-none",
  "hover:not-data-disabled:bg-accent hover:not-data-disabled:text-accent-foreground data-pressed:border-transparent data-pressed:bg-chosen data-pressed:font-medium data-pressed:text-chosen-ink data-pressed:hover:not-data-disabled:bg-chosen/80 data-pressed:hover:not-data-disabled:text-chosen-ink",
  "outline-ring focus-visible:outline-2 focus-visible:-outline-offset-1 data-disabled:cursor-not-allowed data-disabled:opacity-50",
];

export function ChipGroup<Value extends string = string>({
  options,
  value: controlled,
  defaultValue = [],
  onValueChange,
  multiple = true,
  mark = "check",
  clearable = false,
  name,
  disabled,
  className,
  ref,
  ...props
}: ChipGroupProps<Value>) {
  const [value, setInner, row] = useFormValue<readonly Value[], HTMLDivElement>(controlled, defaultValue, ref);

  function change(next: Value[]) {
    setInner(next);
    onValueChange?.(next);
  }

  useEffect(() => {
    const element = row.current;
    if (!element) return;
    function look() {
      const { scrollLeft, scrollWidth, clientWidth } = element!;
      const hidden = scrollWidth - clientWidth;
      // From right to left, scrollLeft goes from 0 to a negative number.
      const left = scrollLeft < 0 || getComputedStyle(element!).direction === "rtl" ? hidden + scrollLeft : scrollLeft;
      element!.toggleAttribute("data-more-left", left > 1);
      element!.toggleAttribute("data-more-right", hidden - left > 1);
    }
    look();
    element.addEventListener("scroll", look, { passive: true });
    const observer = new ResizeObserver(look);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", look);
      observer.disconnect();
    };
    // The clear button changes how far the row scrolls.
  }, [row, options, value.length]);

  /** A chip that is half behind the edge comes into view when people press it. */
  function reveal(event: MouseEvent<HTMLElement>) {
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: smooth ? "smooth" : "instant" });
  }

  return (
    <div className={cn("@container w-full min-w-0", className)}>
      <style href="chip-group" precedence="default">
        {css}
      </style>
      <ToggleGroup<Value>
        ref={row}
        data-slot="chip-group"
        multiple={multiple}
        value={value}
        onValueChange={change}
        disabled={disabled}
        // A few chips fit on two lines. A long row scrolls where there is little room.
        className={cn("flex scroll-px-10 gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] @md:flex-wrap", options.length <= 6 && "flex-wrap")}
        {...props}
      >
        {options.map((option) => (
          <Toggle key={option.value} value={option.value} disabled={option.disabled} data-slot="chip" onClick={reveal} className={cn(chip)}>
            <Mark type={mark} />
            {/* The text moves aside for the mark, inside the same width. So the row never jumps, and both sides keep the same space. */}
            <span
              className={cn(
                "flex items-center gap-1.5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                mark === "check" ? "group-data-pressed:translate-x-2" : "group-data-pressed:-translate-x-1.5",
              )}
            >
              <Steady>{option.label}</Steady>
              {option.count !== undefined && <span className="font-normal text-muted-foreground tabular-nums group-data-pressed:text-inherit">{option.count}</span>}
            </span>
          </Toggle>
        ))}
        {clearable && (
          <button
            type="button"
            disabled={disabled || value.length === 0}
            onClick={() => {
              change([]);
              row.current?.querySelector<HTMLElement>("[data-slot=chip]:not([data-disabled])")?.focus();
            }}
            className="h-8 shrink-0 cursor-pointer rounded-full px-3 text-sm text-muted-foreground outline-ring transition-[color,opacity] hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-1 disabled:hidden disabled:opacity-0 @md:disabled:invisible @md:disabled:inline motion-reduce:transition-none"
          >
            Clear
          </button>
        )}
        {name && !disabled && value.map((one) => <input key={one} type="hidden" name={name} value={one} />)}
      </ToggleGroup>
    </div>
  );
}

/** Keeps room for the bold text, so a chosen chip does not get wider. */
function Steady({ children }: { children: ReactNode }) {
  return (
    <span className="grid text-center *:col-start-1 *:row-start-1">
      <span>{children}</span>
      <span aria-hidden="true" className="invisible font-medium">
        {children}
      </span>
    </span>
  );
}

function Mark({ type }: { type: "check" | "remove" }) {
  return (
    <svg
      className={cn(
        "pointer-events-none absolute size-3.5 scale-50 opacity-0 transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-pressed:scale-100 group-data-pressed:opacity-100 motion-reduce:transition-none",
        type === "check" ? "left-2" : "right-2",
      )}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={type === "check" ? "M20 6 9 17l-5-5" : "M18 6 6 18M6 6l12 12"} />
    </svg>
  );
}
