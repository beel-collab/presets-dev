"use client";

import { Field as BaseField } from "@base-ui/react/field";
import {
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";
import { useFormReset } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface Problem {
  /** Shows inside the input, so it has to be a few words. */
  short: string;
  /** Shows in FieldError. */
  long: string;
}

export interface PickerInputCommonProps {
  /** The form field name. A Field's name works too. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  id?: string;
  "aria-label"?: string;
  /** Points at the input people type in. */
  ref?: Ref<HTMLInputElement>;
}

interface PickerInputProps<Value> extends PickerInputCommonProps {
  slot: string;
  icon: string;
  openLabel: string;
  value: Value | null;
  onChange: (value: Value | null) => void;
  /** The form was reset: go back to the default value. */
  onReset: () => void;
  /** The text the form gets. */
  serialize: (value: Value) => string;
  /** Turns typed text into a value, or null. */
  read: (text: string) => Value | null;
  /** Why a value that was read is not allowed. */
  check: (value: Value) => Problem | undefined;
  unreadable: Problem;
  /** How a picked value reads in the input. */
  write: (value: Value) => string;
  /** How the value reads next to the text while people type. */
  writeHint: (value: Value) => string;
  /** Selects what gets focus in the popover. */
  firstFocus: string;
  contentClassName?: string;
  /** What is in the popover. `shown` is what people are typing, or else the picked value. */
  children: (shown: Value | null, pick: (value: Value) => void) => ReactNode;
}

/** The input of the date picker and the time picker. It reads what people type and shows what it understood. */
export function PickerInput<Value>({
  slot,
  icon,
  openLabel,
  value,
  onChange,
  onReset,
  serialize,
  read,
  check,
  unreadable,
  write,
  writeHint,
  firstFocus,
  contentClassName,
  children,
  name,
  id,
  required,
  disabled,
  placeholder,
  className,
  "aria-label": ariaLabel,
  ref,
}: PickerInputProps<Value>) {
  // What people are typing. Undefined shows the picked value.
  const [draft, setDraft] = useState<string>();
  // People left the input, and the text in it cannot be used.
  const [failed, setFailed] = useState(false);
  // The value before a mistake, so Esc can bring it back.
  const [kept, setKept] = useState<Value | null>(null);
  const [open, setOpen] = useState(false);
  const box = useFormReset<HTMLDivElement>(undefined, () => {
    setDraft(undefined);
    setFailed(false);
    setKept(null);
    onReset();
  });
  const input = useRef<HTMLInputElement>(null);
  const formInput = useRef<HTMLInputElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const focusContent = useRef(true);
  const isTouch = useRef(false);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);

  const formValue = value ? serialize(value) : "";
  const [lastValue, setLastValue] = useState(formValue);
  if (formValue !== lastValue) {
    setLastValue(formValue);
    // A new value from outside replaces the text. An empty one after a mistake does not, so people can fix it.
    if (formValue) {
      setDraft(undefined);
      setFailed(false);
      setKept(null);
    }
  }

  const typed = draft?.trim() ? read(draft) : null;
  const problem = !draft?.trim() ? undefined : typed ? check(typed) : unreadable;
  const hint = typed ? (problem?.short ?? writeHint(typed)) : failed && problem?.short;

  function finish(next: Value | null) {
    setDraft(undefined);
    setFailed(false);
    setKept(null);
    if ((next ? serialize(next) : "") !== formValue) onChange(next);
  }

  /** Takes over what was typed. Returns false when there is nothing new. */
  function commit() {
    if (draft === undefined || failed) return false;
    if (problem) {
      setFailed(true);
      if (value) {
        setKept(value);
        onChange(null);
      }
    } else finish(typed);
    return true;
  }

  const findFirst = () => content.current?.querySelector<HTMLElement>(firstFocus) ?? null;

  function show(moveFocus: boolean) {
    focusContent.current = moveFocus;
    setOpen(true);
    if (open && moveFocus) findFirst()?.focus();
  }

  function press(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      show(true);
    } else if (event.key === "Enter" && commit()) {
      // The first Enter takes over the text. The next one sends the form.
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Escape" && draft !== undefined && !open) {
      event.stopPropagation();
      finish(value ?? kept);
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next, { reason, event }) => {
        // Going to the input while the popover is open keeps it open.
        const to = reason === "focus-out" ? (event as Event as globalThis.FocusEvent).relatedTarget : reason === "outside-press" ? event.target : null;
        if (to && box.current?.contains(to as Node)) return;
        focusContent.current = true;
        setOpen(next);
      }}
    >
      <div
        ref={box}
        data-slot={slot}
        className={cn(
          "has-data-popup-open:[&~[data-slot=field-description]]:invisible",
          "relative flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full min-w-0 items-center rounded-md border border-input bg-background pr-1 transition-colors",
          "outline-ring not-has-[input:disabled]:hover:border-ring/30 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1",
          "has-aria-invalid:border-destructive has-aria-invalid:outline-destructive has-[input:disabled]:opacity-50",
          className,
        )}
      >
        <BaseField.Control
          ref={formInput}
          id={id}
          name={name}
          disabled={disabled}
          value={formValue}
          render={(props) => (
            <TwoInputs
              {...props}
              formInput={formInput}
              formValue={formValue}
              problem={failed ? problem?.long : undefined}
              required={required}
              textProps={{
                ref: input,
                placeholder,
                "aria-label": ariaLabel,
                value: draft ?? (value ? write(value) : ""),
                onChange: (event) => {
                  setDraft(event.target.value);
                  setFailed(false);
                },
                onPointerDown: (event) => event.pointerType === "mouse" && show(false),
                onBlur: commit,
                onKeyDown: press,
              }}
            />
          )}
        />
        <span role="status" className={cn("truncate text-xs text-muted-foreground tabular-nums not-empty:pl-2", problem && "text-destructive")}>
          {hint || null}
        </span>
        <PopoverTrigger
          aria-label={openLabel}
          disabled={disabled}
          className="ml-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:not-data-disabled:bg-accent hover:not-data-disabled:text-accent-foreground focus-visible:outline-2 data-disabled:cursor-not-allowed pointer-coarse:size-8"
        >
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={icon} />
          </svg>
        </PopoverTrigger>
      </div>
      <PopoverContent
        ref={content}
        anchor={box}
        align="start"
        aria-label={openLabel.replace("Open ", "").replace(/^./, (letter) => letter.toUpperCase())}
        className={cn("w-auto p-3", contentClassName)}
        initialFocus={() => (focusContent.current ? findFirst() : false)}
        onPointerDownCapture={({ pointerType }) => {
          isTouch.current = pointerType === "touch";
        }}
        onKeyDownCapture={() => {
          isTouch.current = false;
        }}
        // After a tap the focus goes to the button, so the keyboard of the phone stays closed.
        finalFocus={(type) => (type === "touch" || isTouch.current ? true : input.current)}
      >
        {children(typed ?? value, (next) => {
          finish(next);
          setOpen(false);
        })}
      </PopoverContent>
    </Popover>
  );
}

interface TwoInputsProps extends ComponentProps<"input"> {
  formInput: RefObject<HTMLInputElement | null>;
  formValue: string;
  problem?: string;
  textProps: ComponentProps<"input">;
}

/** The form needs a value such as "2026-01-05", and people type "5 jan". So there is an input for each. */
function TwoInputs({ formInput, formValue, problem, required, textProps, ref, id, name, disabled, onChange, onFocus, onBlur, onKeyDown, ...props }: TwoInputsProps) {
  const text = textProps.ref as RefObject<HTMLInputElement | null>;
  const invalid = Boolean(problem) || props["aria-invalid"];

  // Stops the form from being sent, with a message for FieldError.
  useLayoutEffect(() => formInput.current?.setCustomValidity(problem ?? ""), [formInput, problem]);

  // The Field reads the value from the event, so it has to see the input of the form.
  const asForm = <Event extends FocusEvent<HTMLInputElement> | KeyboardEvent<HTMLInputElement>>(event: Event) =>
    ({ ...event, currentTarget: formInput.current }) as Event;

  return (
    <>
      <input
        ref={ref}
        name={name}
        value={formValue}
        onChange={onChange}
        // Text that cannot be read has its own message, so it does not count as empty too.
        required={required && !problem}
        disabled={disabled}
        onFocus={() => text.current?.focus()}
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        className="pointer-events-none absolute bottom-0 left-3 size-px opacity-0"
      />
      <input
        {...props}
        {...textProps}
        id={id}
        type="text"
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        aria-required={required}
        aria-invalid={invalid}
        onFocus={(event) => onFocus?.(asForm(event))}
        onBlur={(event) => {
          textProps.onBlur?.(event);
          onBlur?.(asForm(event));
        }}
        onKeyDown={(event) => {
          textProps.onKeyDown?.(event);
          onKeyDown?.(asForm(event));
        }}
        // 16px text on phones stops iOS from zooming in when the input is focused.
        className="h-full min-w-16 flex-1 bg-transparent pl-3 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm"
      />
    </>
  );
}
