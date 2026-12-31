"use client";

import { type KeyboardEvent, type Ref, useImperativeHandle, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Input, type InputProps } from "@/components/presets/input";
import { cn } from "@/lib/utils";

export interface SearchFieldProps extends Omit<InputProps, "type" | "ref" | "value" | "defaultValue" | "onValueChange"> {
  value?: string;
  defaultValue?: string;
  /** Called when people type, and with "" when they clear the search. */
  onValueChange?: (value: string) => void;
  /** Points at the input, such as to give it focus. */
  ref?: Ref<HTMLInputElement>;
}

export function SearchField({
  className,
  value,
  defaultValue = "",
  onValueChange,
  onKeyDown,
  disabled,
  ref,
  ...props
}: SearchFieldProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  const text = value ?? innerValue;

  function change(next: string) {
    setInnerValue(next);
    onValueChange?.(next);
  }

  function clearOnEscape(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Escape" || !text || props.readOnly) return;
    // The first press clears the search. The next one can close a dialog around it.
    event.preventDefault();
    event.stopPropagation();
    change("");
  }

  return (
    <div data-slot="search-field" className={cn("relative w-full", className)}>
      <svg
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
      <Input
        {...props}
        ref={input}
        type="search"
        value={text}
        onValueChange={change}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          clearOnEscape(event);
        }}
        disabled={disabled}
        className="px-8 [&::-webkit-search-cancel-button]:hidden"
      />
      {text && !disabled && !props.readOnly && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-1/2 right-1 size-6 -translate-y-1/2 pointer-coarse:size-7 text-muted-foreground"
          aria-label="Clear search"
          onClick={() => {
            change("");
            input.current?.focus();
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Button>
      )}
    </div>
  );
}
