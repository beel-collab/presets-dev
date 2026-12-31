"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import { type ComponentProps, type MouseEvent, type PointerEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface QuantityStepperProps
  extends Omit<BaseInput.Props, "className" | "value" | "defaultValue" | "onValueChange" | "render" | "type" | "min" | "max"> {
  className?: string;
  /** What is counted, such as "Oat milk". Screen readers say it. */
  "aria-label"?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  /** The text of the button at zero. */
  label?: string;
}

export function QuantityStepper({ className, value, defaultValue = 0, onValueChange, max = 99, label = "Add", required, ref, ...props }: QuantityStepperProps) {
  const [count, setOwn, input] = useFormValue<number, HTMLElement>(value, defaultValue, ref);

  return (
    <BaseInput
      {...props}
      ref={input}
      // Zero counts as empty, so a required field asks for at least one.
      value={required && count === 0 ? "" : String(count)}
      render={(input) => (
        <Stepper
          {...input}
          required={required}
          className={className}
          count={count}
          most={max}
          label={label}
          onCount={(next) => {
            setOwn(next);
            onValueChange?.(next);
          }}
        />
      )}
    />
  );
}

interface StepperProps extends ComponentProps<"input"> {
  count: number;
  most: number;
  label: string;
  onCount: (count: number) => void;
}

const ease = "duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";
const button =
  "absolute inset-y-0 z-10 cursor-pointer touch-manipulation rounded-md outline-ring select-none focus-visible:outline-2 disabled:cursor-not-allowed aria-disabled:cursor-not-allowed after:absolute after:rounded-sm after:transition-colors active:after:bg-transparent";

function Stepper({ count, most, label, onCount, className, ref, name, value, required, disabled, id, onFocus, onBlur, ...props }: StepperProps) {
  const add = useRef<HTMLButtonElement>(null);
  // Holding a button keeps counting: 1 up, -1 down.
  const [held, setHeld] = useState<1 | -1>();
  const hasRepeated = useRef(false);
  const [said, setSaid] = useState({ count, text: "" });
  const isEmpty = count === 0;
  const item = props["aria-label"];

  function change(next: number) {
    // The stock can fall below what is in the cart. One less then goes to the most there is.
    if (next < count) next = Math.min(next, most);
    if (next < 0 || next > most) return;
    // The minus button goes away at zero, so focus moves to the button that takes its place.
    if (next === 0) add.current?.focus();
    onCount(next);
    setSaid({ count: next, text: next === 0 ? "Removed" : next === most ? `${next}, no more available` : String(next) });
  }
  const repeat = useEffectEvent((by: 1 | -1) => {
    const next = by < 0 ? Math.min(count - 1, most) : count + 1;
    // Holding minus stops at one, so nothing is removed by accident.
    if (next < 1 || next > most) return setHeld(undefined);
    hasRepeated.current = true;
    change(next);
  });
  useEffect(() => {
    if (!held) return;
    let timer = setTimeout(function again() {
      repeat(held);
      timer = setTimeout(again, 90);
    }, 450);
    return () => clearTimeout(timer);
  }, [held]);

  const press = (by: 1 | -1) => ({
    onPointerDown: (event: PointerEvent) => {
      hasRepeated.current = false;
      if (event.button === 0 && !isEmpty) setHeld(by);
    },
    onPointerUp: () => setHeld(undefined),
    onPointerLeave: () => setHeld(undefined),
    onPointerCancel: () => setHeld(undefined),
    onContextMenu: (event: MouseEvent) => held && event.preventDefault(),
    onClick: (event: MouseEvent) => {
      // The click at the end of a hold is not one more. A click from the keyboard has no detail.
      if (!hasRepeated.current || event.detail === 0) change(count + by);
    },
  });

  return (
    <span
      role="group"
      id={id}
      aria-label={item}
      aria-labelledby={props["aria-labelledby"]}
      aria-describedby={props["aria-describedby"]}
      onFocus={(event) => onFocus?.(event as never)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.(event as never);
      }}
      data-slot="quantity-stepper"
      className={cn(
        "relative inline-block h-(--size) w-28 shrink-0 text-sm font-medium [--size:2.25rem] has-disabled:opacity-50 pointer-coarse:w-34 pointer-coarse:[--size:2.75rem]",
        className,
      )}
    >
      <span aria-hidden="true" className={cn("absolute inset-0 rounded-(--radius-button) border border-input bg-background transition-opacity", ease, isEmpty && "opacity-0", props["aria-invalid"] && "border-destructive opacity-100")} />
      {/* The Add button shrinks until it is the plus button. */}
      <span
        aria-hidden="true"
        className={cn("absolute inset-0 transition-[clip-path,background-color]", ease, isEmpty ? "bg-primary" : "bg-secondary")}
        style={{ clipPath: isEmpty ? "inset(0 0 0 0 round var(--radius-button))" : "inset(3px 3px 3px calc(100% - var(--size) + 3px) round max(calc(var(--radius-button) - 3px), 0px))" }}
      />
      <span aria-hidden="true" className={cn("absolute inset-y-[3px] left-[3px] w-[calc(var(--size)-6px)] rounded-[max(calc(var(--radius-button)-3px),0px)] bg-secondary transition-opacity", ease, isEmpty && "opacity-0")} />
      <span aria-hidden="true" className={cn("absolute inset-0 grid place-items-center text-primary-foreground transition-opacity", ease, !isEmpty && "opacity-0 duration-100")}>
        {label}
      </span>
      <span
        aria-hidden="true"
        className={cn("absolute inset-y-0 right-0 grid w-(--size) place-items-center text-secondary-foreground transition-[opacity,scale]", ease, isEmpty && "scale-50 opacity-0", count >= most && "opacity-50")}
      >
        <Icon path="M12 6v12M6 12h12" />
      </span>
      <span aria-hidden="true" className={cn("absolute inset-y-0 left-0 grid w-(--size) place-items-center text-secondary-foreground transition-[opacity,translate]", ease, isEmpty && "translate-x-1/2 opacity-0")}>
        <Icon path="M6 12h12" className={cn("transition-[opacity,scale]", ease, count <= 1 && "scale-50 opacity-0")} />
        <Icon path="M5 7h14M10 7V4.5h4V7M7 7l.8 12h8.4L17 7M10.5 11v4.5M13.5 11v4.5" className={cn("transition-[opacity,scale]", ease, count > 1 && "scale-50 opacity-0")} />
      </span>
      <Roll count={count} />

      <button
        type="button"
        inert={isEmpty}
        disabled={disabled}
        aria-label={count === 1 ? "Remove" : "One less"}
        className={cn(button, "left-0 w-(--size) after:inset-[3px] hover:enabled:after:bg-foreground/8")}
        {...press(-1)}
      />
      <button
        ref={add}
        type="button"
        disabled={disabled}
        aria-disabled={count >= most || undefined}
        aria-label={isEmpty ? [label, item].filter(Boolean).join(" ") : "One more"}
        className={cn(button, "right-0 hover:enabled:not-aria-disabled:after:bg-foreground/8", isEmpty ? "w-full outline-offset-2 after:inset-0 after:rounded-(--radius-button)" : "w-(--size) after:inset-[3px]")}
        {...press(1)}
      />
      <input
        ref={ref}
        name={name}
        value={value}
        required={required}
        disabled={disabled}
        onChange={(event) => {
          const next = Number(event.currentTarget.value);
          if (Number.isInteger(next)) change(next);
        }}
        onFocus={(event) => {
          event.stopPropagation();
          add.current?.focus();
        }}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 size-px opacity-0"
      />
      <span role="status" className="sr-only">
        {said.count === count && said.text}
      </span>
    </span>
  );
}

/** The number and its neighbors stand in a column. A new count rolls the column up or down, also in the middle of a move. */
function Roll({ count }: { count: number }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 inset-x-(--size) overflow-hidden mask-y-from-70% tabular-nums">
      {[-2, -1, 0, 1, 2]
        .map((offset) => count + offset)
        .filter((number) => number >= 0)
        .map((number) => (
          <span
            key={number}
            className={cn("absolute inset-0 grid place-items-center transition-[translate,opacity]", ease, (number !== count || number === 0) && "opacity-0")}
            style={{ translate: `0 ${(number - count) * 80}%` }}
          >
            {number}
          </span>
        ))}
    </span>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={cn("col-start-1 row-start-1 size-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
