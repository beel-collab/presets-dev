"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface ChoicesProps {
  label: string;
  items: { first: string; label: string; name: string; disabled: boolean; selected: boolean }[];
  onPick: (first: string) => void;
  onClose: () => void;
}

/** Twelve months or twelve years, in the place of the days. */
export function Choices({ label, items, onPick, onClose }: ChoicesProps) {
  const grid = useRef<HTMLDivElement>(null);
  const tabIndex = Math.max(items.findIndex(({ selected }) => selected), 0);

  useEffect(() => grid.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus(), []);

  function move(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      return onClose();
    }
    const buttons = [...event.currentTarget.children] as HTMLElement[];
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const step = { ArrowRight: forward, ArrowLeft: -forward, ArrowDown: 3, ArrowUp: -3, Home: -11, End: 11 }[event.key];
    if (!step) return;
    event.preventDefault();
    const now = buttons.indexOf(event.target as HTMLElement);
    const next = Math.abs(step) === 11 ? Math.min(Math.max(now + step, 0), 11) : now + step;
    buttons[next]?.focus();
  }

  return (
    <div
      ref={grid}
      role="group"
      aria-label={label}
      onKeyDown={move}
      className="absolute inset-0 grid grid-cols-3 gap-1 transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-105 starting:opacity-0"
    >
      {items.map(({ first, label, name, disabled, selected }, index) => (
        <button
          key={index}
          type="button"
          tabIndex={index === tabIndex ? 0 : -1}
          aria-label={name}
          aria-pressed={selected}
          aria-disabled={disabled || undefined}
          onClick={() => !disabled && onPick(first)}
          className={cn(
            "cursor-pointer rounded-md tabular-nums outline-ring focus-visible:outline-2",
            selected ? "bg-primary text-primary-foreground" : !disabled && "hover:bg-accent",
            disabled && "cursor-not-allowed text-muted-foreground/60",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
