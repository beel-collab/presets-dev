"use client";

import { Field } from "@base-ui/react/field";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

// One number fills all stars. When it changes, the edge of the fill sweeps across them.
const css = `
@property --rating { syntax: "<number>"; inherits: true; initial-value: 0; }
[data-slot="rating-stars"] { transition: --rating 160ms cubic-bezier(0.16, 1, 0.3, 1); }
[data-star-fill] {
  /* A star takes up 10% to 90% of its box, so 0.3 is 30% of the star itself. */
  --empty: calc(90% - clamp(0, var(--rating) - var(--star), 1) * 80%);
  clip-path: inset(0 var(--empty) 0 0);
}
[data-star-fill]:dir(rtl) { clip-path: inset(0 0 0 var(--empty)); }
@media (prefers-reduced-motion: reduce) { [data-slot="rating-stars"] { transition: none; } }
`;

const star = "M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z";

function Stars({ value, max, children, className, ...props }: ComponentProps<"span"> & { value: number; max: number }) {
  return (
    <span
      data-slot="rating-stars"
      style={{ "--rating": value } as CSSProperties}
      className={cn("relative inline-flex shrink-0 text-warning", className)}
      {...props}
    >
      <style href="rating" precedence="default">
        {css}
      </style>
      {Array.from({ length: max }, (_, index) => (
        <span key={index} data-star="" aria-hidden="true" style={{ "--star": index } as CSSProperties} className="relative block size-[1em]">
          <svg viewBox="0 0 24 24" className="size-full text-muted-foreground/30" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
            <path d={star} />
          </svg>
          <svg data-star-fill="" viewBox="0 0 24 24" className="absolute inset-0 size-full" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
            <path d={star} />
          </svg>
        </span>
      ))}
      {children}
    </span>
  );
}

export interface RatingDisplayProps extends Omit<ComponentProps<"span">, "children"> {
  /** Any number, such as 4.3. */
  value: number;
  max?: number;
  locale?: string;
}

/** A score that cannot be changed. It fills part of a star, so 4.3 looks like 4.3. */
export function RatingDisplay({ value, max = 5, locale = "en-US", className, ...props }: RatingDisplayProps) {
  const score = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
  return <Stars role="img" aria-label={`${score} out of ${max} stars`} value={value} max={max} className={cn("text-base", className)} {...props} />;
}

export interface RatingProps extends Omit<RadioGroup.Props<number>, "className" | "children" | "value" | "defaultValue" | "onValueChange"> {
  /** null means no stars yet. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  max?: number;
  /** 0.5 also allows half stars. */
  step?: 1 | 0.5;
  /** One word for each star, from worst to best. Shows next to the stars. */
  labels?: string[];
  className?: string;
}

export function Rating({
  value: controlled,
  defaultValue = null,
  onValueChange,
  max = 5,
  step = 1,
  labels,
  required,
  disabled,
  readOnly,
  className,
  ref,
  ...props
}: RatingProps) {
  const [value, setInner, root] = useFormValue<number | null, HTMLDivElement>(controlled, defaultValue, ref);
  const [preview, setPreview] = useState<number | null>(null);
  const pressedAt = useRef<number>(null);

  const shown = preview ?? value ?? 0;
  const choices = Array.from({ length: max / step }, (_, index) => (index + 1) * step);
  const radios = () => root.current!.querySelectorAll<HTMLElement>("[role=radio]");

  function change(next: number | null) {
    setInner(next);
    onValueChange?.(next);
    if (next === null || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chosen = root.current?.querySelectorAll("[data-star]")[Math.ceil(next) - 1];
    chosen?.animate({ scale: [1, 1.18, 1] }, { duration: 220, easing: "ease-out" });
  }

  function choose(next: number) {
    const radio = radios()[choices.indexOf(next)];
    radio.click();
    radio.focus();
  }

  function clear() {
    change(null);
    setPreview(null);
    // The clear button disappears, so the focus goes back to the stars.
    radios()[0].focus();
  }

  function valueAt(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const part = (isRtl ? box.right - event.clientX : event.clientX - box.left) / box.width;
    return Math.min(Math.max(Math.ceil((part * max) / step) * step, step), max);
  }

  function up(event: PointerEvent<HTMLElement>) {
    const next = valueAt(event);
    // A press in one place is a normal click on a radio button. After sliding, there is no click.
    if (pressedAt.current !== null && pressedAt.current !== next) choose(next);
    pressedAt.current = null;
    if (event.pointerType === "touch") setPreview(null);
  }

  function press(event: KeyboardEvent<HTMLElement> & { preventBaseUIHandler: () => void }) {
    if (disabled || readOnly || event.metaKey || event.ctrlKey || event.altKey) return;
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const by = { ArrowUp: 1, ArrowDown: -1, ArrowRight: isRtl ? -1 : 1, ArrowLeft: isRtl ? 1 : -1 }[event.key];
    if (by) {
      // One step more or less. Radio buttons would jump from the last star to the first.
      event.preventDefault();
      event.preventBaseUIHandler();
      const next = Math.min(Math.max((value ?? 0) + by * step, step), max);
      if (next !== value) choose(next);
      return;
    }
    const number = Number(event.key);
    // Some browsers go back a page on Backspace.
    if (event.key === "Backspace") event.preventDefault();
    if (["Backspace", "Delete", "0"].includes(event.key) && !required && value !== null) clear();
    else if (event.key.trim() && number >= 1 && number <= max) {
      choose(number);
    }
  }

  const label = shown ? labels?.[Math.ceil(shown) - 1] : undefined;

  return (
    <RadioGroup<number>
      ref={root}
      data-slot="rating"
      value={value ?? (null as unknown as number)}
      onValueChange={(next) => change(next)}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      onKeyDown={press}
      className={cn("group flex w-fit items-center gap-2 text-[1.75rem] data-disabled:opacity-50", className)}
      {...props}
    >
      <Stars
        value={shown}
        max={max}
        className="-ms-[0.1em] cursor-pointer touch-pan-y rounded-sm outline-ring select-none group-data-disabled:cursor-not-allowed group-data-readonly:cursor-default has-focus-visible:outline-2 has-focus-visible:outline-offset-2 group-data-invalid:[&_svg:not([data-star-fill])]:text-destructive/50"
        {...(!disabled &&
          !readOnly && {
            onPointerDown: (event: PointerEvent<HTMLElement>) => {
              pressedAt.current = event.button === 0 ? valueAt(event) : null;
              setPreview(valueAt(event));
            },
            onPointerMove: (event: PointerEvent<HTMLElement>) => setPreview(valueAt(event)),
            onPointerUp: up,
            onPointerLeave: () => setPreview(null),
            onPointerCancel: () => {
              pressedAt.current = null;
              setPreview(null);
            },
          })}
      >
        {choices.map((choice, index) => (
          // A field of its own, so an outer Field labels the group and each choice keeps its own name.
          <Field.Root key={choice} className="contents">
            <Radio.Root
              value={choice}
              aria-label={[`${choice} ${choice === 1 ? "star" : "stars"}`, labels?.[Math.ceil(choice) - 1]].filter(Boolean).join(", ")}
              className="absolute inset-y-0 outline-hidden"
              style={{ insetInlineStart: `${(index / choices.length) * 100}%`, width: `${100 / choices.length}%` }}
            />
          </Field.Root>
        ))}
      </Stars>
      {labels && (
        // All words share one place, so nothing next to them moves.
        <span aria-hidden="true" className="grid text-sm text-muted-foreground *:col-start-1 *:row-start-1">
          {labels.map((one) => (
            <span key={one} className={cn(one !== label && "invisible")}>
              {one}
            </span>
          ))}
        </span>
      )}
      {!required && !readOnly && (
        <button
          type="button"
          aria-label="Clear rating"
          disabled={disabled || value === null}
          onClick={clear}
          className="grid size-7 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 disabled:invisible"
        >
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </RadioGroup>
  );
}
