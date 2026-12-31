"use client";

import { Field } from "@base-ui/react/field";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, useRef, useState } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface SegmentedControlOption<Value extends string = string> {
  value: Value;
  /** Short, one or two words. All segments are as wide as the longest one. */
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<Value extends string = string>
  extends Omit<RadioGroup.Props<Value>, "className" | "children" | "onValueChange"> {
  /** Two to five options, in reading order. */
  options: readonly SegmentedControlOption<Value>[];
  onValueChange?: (value: Value) => void;
  /** Shows only the icons. Screen readers still hear the labels. */
  iconOnly?: boolean;
  className?: string;
}

// The thumb is a second copy of the labels, on a background, clipped to one segment.
// So a label changes color exactly where the edge of the thumb is. The edges move at different speeds.
const css = `
@property --segment-start { syntax: "<percentage>"; inherits: false; initial-value: 0%; }
@property --segment-end { syntax: "<percentage>"; inherits: false; initial-value: 0%; }
@property --segment-press { syntax: "<length>"; inherits: false; initial-value: 0px; }
[data-slot="segmented-control-thumb"] {
  --inset: var(--segment-press);
  --round: max(calc(var(--radius-button, 8px) - 2px), 0px);
  clip-path: inset(var(--inset) calc(var(--segment-end) + var(--inset)) var(--inset) calc(var(--segment-start) + var(--inset)) round var(--round));
  transition: --segment-start 200ms, --segment-end 200ms, --segment-press 150ms, opacity 150ms;
  transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
}
[data-slot="segmented-control-thumb"]:dir(rtl) {
  clip-path: inset(var(--inset) calc(var(--segment-start) + var(--inset)) var(--inset) calc(var(--segment-end) + var(--inset)) round var(--round));
}
[data-slot="segmented-control-thumb"][data-moving="forward"] { transition-duration: 340ms, 200ms, 150ms, 150ms; }
[data-slot="segmented-control-thumb"][data-moving="back"] { transition-duration: 200ms, 340ms, 150ms, 150ms; }
[data-pressed] > [data-slot="segmented-control-thumb"] { --segment-press: 1.5px; }
@media (prefers-reduced-motion: reduce) { [data-slot="segmented-control-thumb"] { transition: none; } }
`;

const segment =
  "flex h-full min-w-0 items-center justify-center gap-2 px-2.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

/** Where the two edges of the thumb are, when it stands on segment `position`. It can be between two segments. */
function edges(position: number, count: number) {
  return { "--segment-start": `${(position / count) * 100}%`, "--segment-end": `${((count - 1 - position) / count) * 100}%` };
}

export function SegmentedControl<Value extends string = string>({
  options,
  value: controlled,
  defaultValue,
  onValueChange,
  iconOnly = false,
  className,
  ref,
  ...props
}: SegmentedControlProps<Value>) {
  const [value, setInner, root] = useFormValue<Value | undefined, HTMLDivElement>(controlled, defaultValue, ref);
  const index = options.findIndex((option) => option.value === value);

  const [last, setLast] = useState({ index, moving: "" });
  if (last.index !== index) setLast({ index, moving: last.index < 0 ? "in" : index > last.index ? "forward" : "back" });

  const thumb = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; width: number; position: number; time: number; speed: number; moved: boolean }>(null);
  const skipClick = useRef(false);

  function place(position: number) {
    for (const [name, edge] of Object.entries(edges(position, options.length))) thumb.current?.style.setProperty(name, edge);
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    skipClick.current = false;
    thumb.current?.style.removeProperty("transition-duration");
    const chosen = event.currentTarget.querySelector("[role=radio][data-checked]:not([data-disabled], [data-readonly])");
    if (event.button !== 0 || !chosen?.contains(event.target as Node)) return;
    const { width } = chosen.getBoundingClientRect();
    const direction = getComputedStyle(chosen).direction === "rtl" ? -1 : 1;
    drag.current = { x: event.clientX, width: width * direction, position: index, time: event.timeStamp, speed: 0, moved: false };
    event.currentTarget.dataset.pressed = "";
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const now = drag.current;
    if (!now || !thumb.current) return;
    if (!now.moved) {
      if (Math.abs(event.clientX - now.x) < 4) return;
      now.moved = true;
      now.x = event.clientX;
      thumb.current.style.transitionProperty = "--segment-press";
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const position = Math.min(Math.max(index + (event.clientX - now.x) / now.width, 0), options.length - 1);
    const time = Math.max(event.timeStamp - now.time, 1);
    now.speed = now.speed * 0.4 + ((position - now.position) / time) * 0.6;
    now.position = position;
    now.time = event.timeStamp;
    place(position);
  }

  function up(event: PointerEvent<HTMLDivElement>) {
    const now = drag.current;
    drag.current = null;
    delete event.currentTarget.dataset.pressed;
    if (!now?.moved || !thumb.current) return;
    skipClick.current = true;
    // Resting before letting go means no throw. A throw goes one segment at most.
    const speed = event.type === "pointercancel" || event.timeStamp - now.time > 60 ? 0 : now.speed;
    const aim = event.type === "pointercancel" ? index : now.position + Math.min(Math.max(speed * 100, -0.8), 0.8);
    const target = options.reduce((best, option, at) => (!option.disabled && Math.abs(at - aim) < Math.abs(best - aim) ? at : best), index);
    // The easing starts 6 times faster than its average, so this duration goes on at the speed of the finger.
    const duration = speed ? (6 * Math.abs(target - now.position)) / Math.abs(speed) : 280;
    thumb.current.style.removeProperty("transition-property");
    thumb.current.style.transitionDuration = `${Math.min(Math.max(duration, 140), 340)}ms`;
    place(index);
    if (target === index) return;
    const radio = event.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[target];
    radio.click();
    radio.focus();
  }

  /** The browser also sends a click after a drag. It would choose the segment under the finger. */
  function click(event: MouseEvent) {
    if (skipClick.current && event.detail > 0) event.stopPropagation();
  }

  return (
    <RadioGroup<Value>
      ref={root}
      data-slot="segmented-control"
      value={value ?? (null as unknown as Value)}
      onValueChange={(next, details) => {
        onValueChange?.(next);
        if (!details.isCanceled) setInner(next);
      }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={click}
      className={cn(
        "relative grid h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-fit max-w-full touch-pan-y auto-cols-fr grid-flow-col rounded-(--radius-button) bg-secondary p-0.5 text-sm font-medium select-none",
        "data-disabled:opacity-50 data-invalid:ring-1 data-invalid:ring-destructive aria-invalid:ring-1 aria-invalid:ring-destructive",
        className,
      )}
      {...props}
    >
      <style href="segmented-control" precedence="default">
        {css}
      </style>
      {options.map(({ value: own, label, icon, disabled }) => (
        // A field of its own, so an outer Field labels the group and each segment is named by its own text.
        <Field.Root key={own} className="contents">
          <Radio.Root
            value={own}
            disabled={disabled}
            data-slot="segmented-control-item"
            className={cn(
              segment,
              "cursor-pointer rounded-(--radius-button) text-muted-foreground transition-colors not-data-disabled:hover:text-foreground data-checked:cursor-grab data-checked:active:cursor-grabbing",
              "outline-ring focus-visible:outline-2 focus-visible:outline-offset-1 data-disabled:cursor-not-allowed",
              disabled && "opacity-50",
            )}
          >
            {icon}
            <span className={iconOnly ? "sr-only" : "truncate"}>{label}</span>
          </Radio.Root>
        </Field.Root>
      ))}
      {index >= 0 && (
        <div
          ref={thumb}
          aria-hidden="true"
          data-slot="segmented-control-thumb"
          data-moving={last.moving}
          style={edges(index, options.length) as CSSProperties}
          className={cn(
            "pointer-events-none absolute inset-0.5 grid auto-cols-fr grid-flow-col bg-background text-foreground dark:bg-input",
            last.moving === "in" && "starting:opacity-0",
          )}
        >
          {options.map(({ value: own, label, icon }) => (
            <span key={own} className={segment}>
              {icon}
              {!iconOnly && <span className="truncate">{label}</span>}
            </span>
          ))}
        </div>
      )}
    </RadioGroup>
  );
}
