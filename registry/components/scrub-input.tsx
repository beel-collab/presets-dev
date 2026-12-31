"use client";

import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { type ChangeEvent, type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useEffectEvent, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface ScrubInputProps
  extends Omit<BaseNumberField.Root.Props, "className" | "children" | "format" | "locale" | "step" | "largeStep" | "smallStep" | "onValueChange" | "onValueCommitted"> {
  className?: string;
  /** The part people drag: a letter, a short word or an icon. */
  label: ReactNode;
  /** Shown after the number, such as "px". */
  unit?: string;
  /** Other units people can type, and how many of `unit` each one is, such as { rem: 16 }. */
  units?: Record<string, number>;
  step?: number;
  /** How many decimals a result keeps. */
  decimals?: number;
  /** Called many times during a drag. */
  onValueChange?: (value: number | null) => void;
  /** Called once per change: after a drag, a key or a typed number. */
  onValueCommitted?: (value: number | null) => void;
  placeholder?: string;
}

export function ScrubInput({
  className,
  label,
  unit = "",
  units,
  step = 1,
  decimals = 2,
  min = -Infinity,
  max = Infinity,
  onValueChange,
  onValueCommitted,
  placeholder,
  "aria-label": ariaLabel,
  value: controlled,
  defaultValue,
  ref,
  ...props
}: ScrubInputProps) {
  const [value, setValue, root] = useFormValue<number | null, HTMLDivElement>(controlled, defaultValue ?? null, ref);
  return (
    <BaseNumberField.Root
      ref={root}
      data-slot="scrub-input"
      min={min === -Infinity ? undefined : min}
      max={max === Infinity ? undefined : max}
      step="any"
      locale="en-US"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
      className={cn("@container h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full", className)}
      {...props}
    >
      <BaseNumberField.Input
        aria-label={ariaLabel ?? (typeof label === "string" ? label : undefined)}
        placeholder={placeholder}
        render={(input, { value }) => (
          <Row
            {...input}
            number={value}
            label={label}
            unit={unit}
            units={{ ...units, [unit]: 1 }}
            step={step}
            lowest={min}
            highest={max}
            fit={(next) => Math.min(Math.max(Number(next.toFixed(decimals)), min), max)}
            onCommit={onValueCommitted}
          />
        )}
      />
    </BaseNumberField.Root>
  );
}

interface RowProps extends ComponentProps<"input"> {
  number: number | null;
  label: ReactNode;
  unit: string;
  units: Record<string, number>;
  step: number;
  lowest: number;
  highest: number;
  /** Rounds a number and keeps it inside the limits. */
  fit: (value: number) => number;
  onCommit?: (value: number | null) => void;
}

function Row({ number, label, unit, units, step, lowest, highest, fit, onCommit, onChange, onBlur, className, ref, ...props }: RowProps) {
  // What people type, until they press Enter or leave.
  const [text, setText] = useState<string>();
  const [isWrong, setIsWrong] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  // How far the label was dragged, in pixels. It moves the small ruler.
  const [dragged, setDragged] = useState<number>();
  const drag = useRef<{ x: number; from: number | null; steps: number; last: number | null }>(null);
  const box = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => box.current!, []);

  // The commas are gone by now, so the whole number is selected.
  useLayoutEffect(() => {
    if (isFocused) box.current?.select();
  }, [isFocused]);

  const canChange = !props.disabled && !props.readOnly;
  // While people type, the number has no commas: 1,500 with a digit less would turn into 1,50.
  const written = number === null ? "" : isFocused ? String(number) : number.toLocaleString("en-US", { maximumFractionDigits: 20 });
  const result = text === undefined ? null : calculate(text, number ?? 0, units);
  const preview = result !== null && text?.trim() !== String(fit(result)) ? fit(result) : null;

  /** Base UI keeps the number and tells the form. It reads it from the event. */
  function save(next: number) {
    if (next !== number) onChange?.({ nativeEvent: new Event("input"), currentTarget: { value: next.toString() } } as ChangeEvent<HTMLInputElement>);
  }
  function commit(next: number) {
    save(next);
    if (next !== number) onCommit?.(next);
  }

  function grab(event: PointerEvent<HTMLElement>) {
    if (!canChange || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, from: number, steps: 0, last: number };
  }
  function pull(event: PointerEvent<HTMLElement>) {
    const now = drag.current;
    if (!now) return;
    const moved = event.clientX - now.x;
    // A press that shakes a little is still a press.
    if (dragged === undefined && Math.abs(moved) < 3) return;
    now.x = event.clientX;
    setText(undefined);
    setDragged((dragged ?? 0) + moved);
    const start = now.from ?? 0;
    const steps = now.steps + moved * (event.shiftKey ? 10 : event.altKey ? 0.1 : 1);
    // The count stops at a limit too, so turning back works at once.
    now.steps = Math.min(Math.max(steps, Math.floor((lowest - start) / step)), Math.ceil((highest - start) / step));
    const next = fit(start + (event.altKey ? Math.trunc(now.steps * 10) / 10 : Math.trunc(now.steps)) * step);
    now.last = next;
    save(next);
  }
  function release() {
    const now = drag.current;
    drag.current = null;
    if (!now) return;
    if (dragged === undefined) return box.current?.focus();
    setDragged(undefined);
    if (now.last !== now.from) onCommit?.(now.last);
  }

  const isDragging = dragged !== undefined;
  const cancel = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (event.key !== "Escape") return;
    // Escape during a drag puts the first number back, and leaves a dialog around it open.
    event.stopPropagation();
    if (typeof drag.current?.from === "number") save(drag.current.from);
    drag.current = null;
    setDragged(undefined);
  });
  useEffect(() => {
    if (!isDragging) return;
    window.addEventListener("keydown", cancel, true);
    return () => window.removeEventListener("keydown", cancel, true);
  }, [isDragging]);

  function press(event: KeyboardEvent<HTMLInputElement>) {
    if (!canChange) return;
    const direction = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (direction) {
      event.preventDefault();
      const size = step * (event.shiftKey ? 10 : event.altKey ? 0.1 : 1);
      commit(fit((result ?? number ?? 0) + size * direction));
      setText(undefined);
      setIsWrong(false);
    }
    if (event.key === "Enter" && text !== undefined) {
      // The first Enter works out the sum. The next one sends the form.
      event.preventDefault();
      if (result === null && text.trim()) return setIsWrong(true);
      if (result !== null) commit(fit(result));
      setText(undefined);
      requestAnimationFrame(() => box.current?.select());
    }
    if (event.key === "Escape" && text !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      setText(undefined);
      setIsWrong(false);
    }
  }

  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center overflow-hidden rounded-md border border-input bg-background transition-colors has-disabled:opacity-50",
        "outline-ring not-has-disabled:hover:border-ring/30 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1",
        "has-aria-invalid:border-destructive has-aria-invalid:outline-destructive",
        isDragging && "border-ring bg-accent",
      )}
    >
      <span
        aria-hidden="true"
        onPointerDown={grab}
        onPointerMove={pull}
        onPointerUp={release}
        onPointerCancel={release}
        className={cn(
          "flex h-full min-w-9 shrink-0 touch-none items-center justify-center px-2.5 text-sm text-muted-foreground transition-colors select-none [&_svg]:size-4",
          canChange && "cursor-ew-resize hover:text-foreground",
          isDragging && "text-foreground",
          // In a narrow box, a sum and its result need the room more than the label.
          preview !== null && "@max-[8rem]:hidden",
        )}
      >
        {label}
      </span>
      <input
        {...props}
        ref={box}
        type="text"
        inputMode="text"
        maxLength={80}
        aria-invalid={isWrong || props["aria-invalid"]}
        value={text ?? written}
        onChange={(event) => {
          setText(event.currentTarget.value);
          setIsWrong(false);
        }}
        onMouseDown={(event) => {
          if (document.activeElement === event.currentTarget) return;
          // The first press selects the number, so typing replaces it.
          event.preventDefault();
          event.currentTarget.focus();
        }}
        onFocus={(event) => {
          props.onFocus?.(event);
          setIsFocused(true);
        }}
        onKeyDown={press}
        onBlur={(event) => {
          if (result !== null) commit(fit(result));
          setText(undefined);
          setIsWrong(false);
          setIsFocused(false);
          onBlur?.(event);
        }}
        // 16px text on phones stops iOS from zooming in when the input is focused.
        className={cn("h-full w-full min-w-0 bg-transparent text-base tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm", preview !== null && "@max-[8rem]:pl-2.5", className)}
      />
      <span aria-hidden="true" className="shrink-0 px-2 text-xs text-muted-foreground tabular-nums select-none empty:px-1">
        {preview === null ? unit : `= ${preview}`}
      </span>
      {isDragging && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 mask-x-from-70% motion-reduce:hidden">
          <span
            className="absolute -inset-x-2 bottom-0 h-1 bg-[repeating-linear-gradient(to_right,var(--muted-foreground)_0_1px,transparent_1px_8px)]"
            style={{ transform: `translateX(${dragged % 8}px)` }}
          />
        </span>
      )}
      <span role="status" className="sr-only">
        {isWrong ? "This is not a number or a sum." : ""}
      </span>
    </div>
  );
}

/**
 * Works out sums such as 24*2+4, (100-16)/3 or 2rem+8. Returns null when it is not one.
 * It reads the text itself and never runs it. A sum that starts with + * or / goes on from the current number.
 */
function calculate(text: string, current: number, units: Record<string, number>): number | null {
  const parts = text.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").match(/\d+(?:[.,]\d+)*|[.,]\d+|[-+*/()]|[a-z%°]+|\S/gi) ?? [];
  let index = 0;
  const wrong = () => {
    throw new SyntaxError();
  };

  function sum(first = product()): number {
    let total = first;
    while (parts[index] === "+" || parts[index] === "-") total += parts[index++] === "+" ? product() : -product();
    return total;
  }
  function product(first = value()): number {
    let total = first;
    while (parts[index] === "*" || parts[index] === "/") total = parts[index++] === "*" ? total * value() : total / value();
    return total;
  }
  function value(): number {
    const part = parts[index++] ?? "";
    if (part === "-") return -value();
    let found = 0;
    if (part === "(") {
      found = sum();
      if (parts[index++] !== ")") wrong();
    } else if (/^[.,]?\d/.test(part)) {
      // 1,5 is one and a half. 1,250 is a thousand and more.
      found = Number(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(part) ? part.replace(/,/g, "") : part.replace(",", "."));
    } else wrong();
    const size = Object.entries(units).find(([name]) => name && name.toLowerCase() === parts[index]?.toLowerCase())?.[1];
    if (size === undefined) return found;
    index += 1;
    return found * size;
  }

  try {
    const goesOn = ["+", "*", "/"].includes(parts[0] ?? "");
    const total = goesOn ? sum(parts[0] === "+" ? current : product(current)) : sum();
    return index === parts.length && Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}
