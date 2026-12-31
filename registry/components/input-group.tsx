"use client";

import { Field } from "@base-ui/react/field";
import { type ComponentProps, type MouseEvent, type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

/** One box around an Input and the text, list or button that belong to it. */
export function InputGroup({ className, onMouseDown, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="input-group"
      onMouseDown={(event) => {
        onMouseDown?.(event);
        if (!event.defaultPrevented) focusInput(event);
      }}
      className={cn(
        "flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full min-w-0 overflow-hidden rounded-md border border-input bg-background outline-ring transition-colors",
        "[&>*+*:not(.sr-only)]:border-s [&>*+*:not(.sr-only)]:border-s-input",
        // The box draws the border and the outline, so the input inside loses its own.
        "*:data-[slot^=input]:h-full *:data-[slot^=input]:rounded-none *:data-[slot=input]:text-ellipsis *:data-[slot^=input]:border-0 *:data-[slot^=input]:outline-none",
        // The input keeps room for a few letters. A long text next to it gets cut first.
        "*:data-[slot=input]:w-0 *:data-[slot=input]:flex-[1_0_6rem] *:data-[slot=input-box]:w-0 *:data-[slot=input-box]:flex-[1_0_6rem] *:data-[slot=input]:disabled:bg-muted",
        "hover:not-has-[input:disabled]:border-ring/30 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1",
        "has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:outline-destructive",
        // With several inputs each can be smaller, and the outline goes on the one people type in.
        "*:data-[slot=input]:in-[:has(>[data-slot=input]~[data-slot=input])]:basis-12 has-[>[data-slot=input]~[data-slot=input]]:outline-none *:data-[slot=input]:focus-visible:in-[:has(>[data-slot=input]~[data-slot=input])]:rounded-md *:data-[slot=input]:focus-visible:in-[:has(>[data-slot=input]~[data-slot=input])]:outline-2 *:data-[slot=input]:focus-visible:in-[:has(>[data-slot=input]~[data-slot=input])]:outline-solid *:data-[slot=input]:focus-visible:-outline-offset-3",
        "[&>button]:h-full [&>button]:rounded-none [&>button]:border-y-0 [&>button]:border-e-0 [&>button]:outline-current [&>button]:focus-visible:rounded-md [&>button]:focus-visible:-outline-offset-3 [&>button]:active:scale-100!",
        // A CopyButton keeps room for the longer word "Copied". Here that word uses the space at the side, so "Copy" stands in the middle.
        "[&>[data-slot=copy-button]>span>span]:relative [&>[data-slot=copy-button]>span>span]:after:absolute [&>[data-slot=copy-button]>span:has([data-copied])]:-translate-x-1.5",
        className,
      )}
      {...props}
    />
  );
}

/** Fixed text that belongs to the value, such as "https://" or "kg". */
export function InputGroupText({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="group-text"
      className={cn(
        "flex min-w-0 cursor-text items-center bg-muted px-3 text-base text-muted-foreground select-none in-[:has(>input:disabled)]:cursor-not-allowed sm:text-sm [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
    </span>
  );
}

export interface InputGroupSelectItem {
  value: string;
  label: string;
  /** One short line under the name, in the open list. */
  description?: ReactNode;
}

export interface InputGroupSelectProps {
  /** What people choose, such as "Unit". Screen readers say it. */
  label: string;
  items: readonly (string | InputGroupSelectItem)[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The form gets the choice under this name. */
  name?: string;
  disabled?: boolean;
  className?: string;
}

/** A short list joined to the input, such as units. The first item is chosen when you give no value. */
export function InputGroupSelect({ label, items, value, defaultValue, onValueChange, name, disabled, className }: InputGroupSelectProps) {
  const options = items.map((item) => (typeof item === "string" ? { value: item, label: item } : item));

  const box = useRef<HTMLDivElement>(null);
  const isInputDisabled = useInputDisabled(box);

  return (
    // The Field around the group belongs to the input. The list gets its own, so it does not take the label, the error or the name.
    <Field.Root ref={box} name={name} disabled={disabled || isInputDisabled} className="shrink-0">
      <Select
        items={options}
        value={value}
        defaultValue={value === undefined ? (defaultValue ?? options[0]?.value) : undefined}
        onValueChange={(next) => next !== null && onValueChange?.(next)}
      >
        <SelectTrigger
          aria-label={label}
          className={cn("h-full rounded-none border-0 px-3 font-medium hover:not-data-disabled:bg-accent focus-visible:rounded-md focus-visible:-outline-offset-3 data-popup-open:bg-accent", className)}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((item) => (
            <SelectItem key={item.value} value={item.value} description={item.description}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field.Root>
  );
}

/** A disabled Field disables its input. The list has its own Field, so it looks at the input. */
function useInputDisabled(part: RefObject<HTMLElement | null>) {
  const [isDisabled, setIsDisabled] = useState(false);
  useEffect(() => {
    const input = part.current?.closest("[data-slot=input-group]")?.querySelector<HTMLInputElement>("input[data-slot=input]");
    if (!input) return;
    const look = () => setIsDisabled(input.disabled);
    look();
    const observer = new MutationObserver(look);
    observer.observe(input, { attributeFilter: ["disabled"] });
    return () => observer.disconnect();
  }, [part]);
  return isDisabled;
}

/** The fixed text works like the input. */
function focusInput(event: MouseEvent<HTMLDivElement>) {
  const text = (event.target as HTMLElement).closest("[data-slot=group-text]");
  if (!text || !event.currentTarget.contains(text)) return;
  event.preventDefault();
  // Text goes with the input before it, such as a unit. A text at the start goes with the first one.
  const inputs = [...event.currentTarget.querySelectorAll<HTMLInputElement>("input[data-slot=input]")];
  const input = inputs.findLast((one) => one.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING) ?? inputs[0];
  input?.focus();
  if (input?.selectionStart != null) input.setSelectionRange(input.value.length, input.value.length);
}
