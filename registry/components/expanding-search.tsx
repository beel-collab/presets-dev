"use client";

import { type FocusEvent, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { SearchField, type SearchFieldProps } from "@/components/presets/search-field";
import { cn } from "@/lib/utils";

export interface ExpandingSearchProps extends SearchFieldProps {
  /** What is searched, such as "Search projects". It names the button and the field. */
  "aria-label": string;
  /** The width of the open field, in CSS. It never gets wider than the space around it. */
  width?: string;
}

/** A round button that opens into a search field. It closes again when people leave it empty. */
export function ExpandingSearch({ "aria-label": label, width = "16rem", value, defaultValue = "", onValueChange, onKeyDown, onBlur, disabled, className, ref, ...props }: ExpandingSearchProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [wanted, setWanted] = useState(false);
  const text = value ?? innerValue;
  // A search that is on is never hidden.
  const open = wanted || text !== "";
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const button = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  // The button and the field take turns, so the focus goes along.
  useLayoutEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (open ? input : button).current?.focus();
  }, [open]);

  return (
    <div
      data-slot="expanding-search"
      data-open={open || undefined}
      onBlur={(event: FocusEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setWanted(false);
      }}
      style={{ width: open ? width : "2.25rem" }}
      className={cn(
        "relative h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] max-w-full min-w-8 overflow-clip rounded-full border border-input bg-background transition-[width] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        "outline-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1",
        className,
      )}
    >
      {!open && (
        <Button
          ref={button}
          variant="ghost"
          size="icon"
          aria-label={label}
          aria-expanded={false}
          disabled={disabled}
          className="absolute -inset-px size-auto rounded-full focus-visible:-outline-offset-2"
          onClick={() => {
            moveFocus.current = true;
            setWanted(true);
          }}
        />
      )}
      {/* The icon of the field is also the icon of the button, so it stays while the box opens. */}
      <div inert={!open} className={cn("absolute -inset-px", !open && "pointer-events-none")}>
        <SearchField
          {...props}
          ref={input}
          aria-label={label}
          value={text}
          onValueChange={(next) => {
            setInnerValue(next);
            // Clearing keeps the field open, so people can type the next word.
            setWanted(true);
            onValueChange?.(next);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.key !== "Escape" || text) return;
            event.stopPropagation();
            moveFocus.current = true;
            setWanted(false);
          }}
          onBlur={onBlur}
          disabled={disabled}
          className={cn("[&>svg]:transition-transform [&>svg]:duration-250 motion-reduce:[&>svg]:transition-none [&_input]:border-transparent! [&_input]:bg-transparent [&_input]:outline-none", !open && "[&>svg]:-translate-x-0.5 [&_input]:placeholder:text-transparent")}
        />
      </div>
    </div>
  );
}
